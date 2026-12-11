const mongoose = require("mongoose");

const agencySettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "agency", unique: true },
    companyName: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    website: { type: String, default: "" },
    documentLogo: {
      type: String,
      default: "",
      maxlength: 700000,
      match: /^(|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})$/,
    },
    invoiceStamp: {
      type: String,
      default: "",
      maxlength: 700000,
      match: /^(|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})$/,
    },
    quoteStamp: {
      type: String,
      default: "",
      maxlength: 700000,
      match: /^(|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})$/,
    },
    voucherStamp: {
      type: String,
      default: "",
      maxlength: 700000,
      match: /^(|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})$/,
    },
    contractStamp: {
      type: String,
      default: "",
      maxlength: 700000,
      match: /^(|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})$/,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AgencySettings", agencySettingsSchema);
