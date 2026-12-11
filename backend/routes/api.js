const express = require("express");
const mongoose = require("mongoose");

const Client = require("../models/Client");
const Reservation = require("../models/Reservation");
const CashbookEntry = require("../models/CashbookEntry");
const Document = require("../models/Document");
const DocumentCounter = require("../models/DocumentCounter");
const AgencySettings = require("../models/AgencySettings");
const { City, Country, State } = require("country-state-city");
const { encryptSecret } = require("../utils/fieldEncryption");

const router = express.Router();
let locationIndex;

const normalizeLocation = (value) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();

const getLocationIndex = () => {
  if (locationIndex) return locationIndex;

  const countries = new Map(
    Country.getAllCountries().map((country) => [country.isoCode, country.name])
  );
  const states = new Map(
    State.getAllStates().map((state) => [
      `${state.countryCode}:${state.isoCode}`,
      state.name,
    ])
  );
  const entries = [];

  for (const country of Country.getAllCountries()) {
    entries.push({
      value: country.name,
      label: country.name,
      primary: country.name,
      region: "",
      country: country.name,
    });
  }

  for (const state of State.getAllStates()) {
    const country = countries.get(state.countryCode);
    if (!country) continue;
    entries.push({
      value: `${state.name}, ${country}`,
      label: `${state.name}, ${country}`,
      primary: state.name,
      region: state.name,
      country,
    });
  }

  for (const city of City.getAllCities()) {
    const country = countries.get(city.countryCode);
    if (!country) continue;
    const region = states.get(`${city.countryCode}:${city.stateCode}`) || "";
    const value = [city.name, region, country].filter(Boolean).join(", ");
    entries.push({
      value,
      label: value,
      primary: city.name,
      region,
      country,
    });
  }

  locationIndex = entries.map((entry) => ({
    ...entry,
    searchText: normalizeLocation(
      [entry.primary, entry.region, entry.country].filter(Boolean).join(" ")
    ),
    normalizedPrimary: normalizeLocation(entry.primary),
    normalizedRegion: normalizeLocation(entry.region),
    normalizedCountry: normalizeLocation(entry.country),
  }));
  return locationIndex;
};

const documentPrefixes = { invoice: "FAC", quote: "DEV" };

const formatDocumentNumber = (type, year, sequence) =>
  `${documentPrefixes[type]}-${year}-${String(sequence).padStart(3, "0")}`;

const getDocumentSequence = async (type, year) => {
  const prefix = `${documentPrefixes[type]}-${year}-`;
  const [counter, documents] = await Promise.all([
    DocumentCounter.findOne({ type, year }).lean(),
    Document.find({
      type,
      number: new RegExp(`^${prefix}\\d{3,5}$`),
    }).select("number").lean(),
  ]);
  const storedSequence = documents.reduce((highest, document) => {
    const sequence = Number(document.number.slice(prefix.length));
    return Number.isSafeInteger(sequence) ? Math.max(highest, sequence) : highest;
  }, 0);
  return Math.max(counter?.sequence || 0, storedSequence);
};

const getNextDocumentNumber = async (type) => {
  const year = new Date().getFullYear();
  const sequence = await getDocumentSequence(type, year);
  return formatDocumentNumber(type, year, sequence + 1);
};

const reserveDocumentNumber = async (type) => {
  const year = new Date().getFullYear();
  const highestStoredSequence = await getDocumentSequence(type, year);
  const filter = { type, year };

  try {
    await DocumentCounter.updateOne(
      filter,
      { $max: { sequence: highestStoredSequence } },
      { upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
  }

  const counter = await DocumentCounter.findOneAndUpdate(
    filter,
    { $inc: { sequence: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return {
    number: formatDocumentNumber(type, year, counter.sequence),
    nextNumber: formatDocumentNumber(type, year, counter.sequence + 1),
  };
};

const serialize = (record) => {
  const data = record.toObject({ versionKey: false });
  data.id = data._id.toString();
  delete data._id;
  if (record.constructor.modelName === "Client") {
    data.hasSchengenPassword = Boolean(data.schengenPassword);
    data.schengenPassword = "";
  }
  return data;
};

const summarizeDocument = (record) => {
  const data = serialize(record);
  if (data.attachment?.dataUrl) {
    data.hasAttachment = true;
    delete data.attachment.dataUrl;
  }
  return data;
};

const normalizeInput = (Model, body) => {
  const data = { ...body };
  if (Model === Client) {
    if (!data.schengenPassword) delete data.schengenPassword;
    else data.schengenPassword = encryptSecret(data.schengenPassword);
  }
  return data;
};

const sendError = (error, next) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    error.status = 400;
  }
  next(error);
};

router.get("/locations", (req, res) => {
  const search = typeof req.query.search === "string"
    ? normalizeLocation(req.query.search.trim())
    : "";
  if (search.length < 2) return res.json({ data: [] });

  const matches = getLocationIndex()
    .filter((location) => location.searchText.includes(search))
    .map((location) => ({
      ...location,
      rank: location.normalizedPrimary.startsWith(search)
        ? 0
        : location.normalizedRegion.startsWith(search)
          ? 1
          : location.normalizedCountry.startsWith(search)
            ? 2
            : 3,
    }))
    .sort((left, right) => left.rank - right.rank || left.label.localeCompare(right.label))
    .slice(0, 20)
    .map(({ value, label }) => ({ value, label }));

  res.json({ data: matches });
});

const createCollectionRoutes = (Model, path) => {
  router.get(`/${path}`, async (req, res, next) => {
    try {
      const records = await Model.find().sort({ createdAt: -1 });
      const data = records.map(Model === Document ? summarizeDocument : serialize);
      if (Model === Document) data.forEach((record) => delete record.payload);
      res.json({ data });
    } catch (error) {
      sendError(error, next);
    }
  });

  router.post(`/${path}`, async (req, res, next) => {
    try {
      const input = normalizeInput(Model, req.body);
      let issuedNumber;
      if (Model === Document && documentPrefixes[input.type]) {
        const draft = new Model({ ...input, number: "pending" });
        await draft.validate();
        issuedNumber = await reserveDocumentNumber(input.type);
        input.number = issuedNumber.number;
      }

      const record = await Model.create(input);
      const data = serialize(record);
      if (issuedNumber) data.nextNumber = issuedNumber.nextNumber;
      res.status(201).json({ data });
    } catch (error) {
      sendError(error, next);
    }
  });

  router.get(`/${path}/:id`, async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid record id" });
      }
      const record = await Model.findById(req.params.id);
      if (!record) {
        return res.status(404).json({ success: false, message: "Record not found" });
      }
      res.json({ data: serialize(record) });
    } catch (error) {
      sendError(error, next);
    }
  });

  router.put(`/${path}/:id`, async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid record id" });
      }

      const updates = normalizeInput(Model, req.body);
      delete updates._id;
      delete updates.id;
      delete updates.__v;
      delete updates.createdAt;
      if (Model === Document) delete updates.number;

      const record = await Model.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      });
      if (!record) {
        return res.status(404).json({ success: false, message: "Record not found" });
      }
      res.json({ data: serialize(record) });
    } catch (error) {
      sendError(error, next);
    }
  });

  router.delete(`/${path}/:id`, async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid record id" });
      }
      const record = await Model.findByIdAndDelete(req.params.id);
      if (!record) {
        return res.status(404).json({ success: false, message: "Record not found" });
      }
      res.json({ data: serialize(record) });
    } catch (error) {
      sendError(error, next);
    }
  });
};

createCollectionRoutes(Client, "clients");
createCollectionRoutes(Reservation, "reservations");
createCollectionRoutes(CashbookEntry, "cashbook");

router.get("/documents/next-number", async (req, res, next) => {
  try {
    const { type } = req.query;
    if (!documentPrefixes[type]) {
      return res.status(400).json({
        success: false,
        message: "Document type must be invoice or quote",
      });
    }
    res.json({ data: { number: await getNextDocumentNumber(type) } });
  } catch (error) {
    sendError(error, next);
  }
});

router.get("/documents/:id/file", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid record id" });
    }
    const record = await Document.findById(req.params.id).select("attachment");
    if (!record?.attachment?.dataUrl) {
      return res.status(404).json({ success: false, message: "Document file not found" });
    }
    res.json({
      data: {
        name: record.attachment.name,
        mimeType: record.attachment.mimeType,
        dataUrl: record.attachment.dataUrl,
      },
    });
  } catch (error) {
    sendError(error, next);
  }
});

createCollectionRoutes(Document, "documents");

router.get("/settings", async (req, res, next) => {
  try {
    const settings = await AgencySettings.findOne({ key: "agency" });
    res.json({ data: settings ? serialize(settings) : null });
  } catch (error) {
    sendError(error, next);
  }
});

router.put("/settings", async (req, res, next) => {
  try {
    const settings = await AgencySettings.findOneAndUpdate(
      { key: "agency" },
      { ...req.body, key: "agency" },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({ data: serialize(settings) });
  } catch (error) {
    sendError(error, next);
  }
});

module.exports = router;
