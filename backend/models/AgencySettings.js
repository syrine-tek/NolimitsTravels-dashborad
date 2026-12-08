const mongoose = require("mongoose");

const agencySettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "agency", unique: true },
    companyName: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    website: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AgencySettings", agencySettingsSchema);
