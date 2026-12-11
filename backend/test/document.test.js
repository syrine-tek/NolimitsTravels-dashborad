const assert = require("node:assert/strict");
const test = require("node:test");

const AgencySettings = require("../models/AgencySettings");
const Document = require("../models/Document");

test("agency settings accept optional scanned document stamps", async () => {
  const settings = new AgencySettings({
    invoiceStamp: "data:image/png;base64,aGVsbG8=",
    quoteStamp: "data:image/jpeg;base64,aGVsbG8=",
    voucherStamp: "data:image/webp;base64,aGVsbG8=",
  });

  await settings.validate();
  assert.equal(settings.contractStamp, "");
});

test("agency settings reject unsupported stamp image formats", async () => {
  const settings = new AgencySettings({
    contractStamp: "data:image/gif;base64,aGVsbG8=",
  });

  await assert.rejects(settings.validate(), { name: "ValidationError" });
});

test("archive documents accept supported uploaded files", async () => {
  const document = new Document({
    type: "invoice",
    number: "old-invoice",
    date: "2026-12-11",
    attachment: {
      name: "invoice.pdf",
      mimeType: "application/pdf",
      dataUrl: "data:application/pdf;base64,JVBERi0=",
    },
  });

  await document.validate();
});

test("archive documents accept the other type", async () => {
  const document = new Document({
    type: "other",
    number: "miscellaneous-file",
    date: "2026-12-11",
  });

  await document.validate();
});

test("archive documents reject unsupported attachment formats", async () => {
  const document = new Document({
    type: "invoice",
    number: "old-invoice",
    date: "2026-12-11",
    attachment: {
      name: "invoice.gif",
      mimeType: "image/gif",
      dataUrl: "data:image/gif;base64,aGVsbG8=",
    },
  });

  await assert.rejects(document.validate(), { name: "ValidationError" });
});
