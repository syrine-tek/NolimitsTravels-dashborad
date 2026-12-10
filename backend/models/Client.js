const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    amount: { type: Number, min: 0, default: 0 },
    paymentStatus: { type: String, enum: ["paid", "unpaid"], default: "unpaid" },
    serviceType: {
      type: String,
      enum: ["thailand-visa", "schengen-visa", "hotel-reservation", "ticket-reservation", "other"],
      default: "other",
    },
    otherService: { type: String, default: "" },
    thailandStatus: { type: String, enum: ["approved", "pending", "refused"], default: "pending" },
    thailandEntryType: { type: String, enum: ["single", "multiple"], default: "single" },
    schengenStatus: { type: String, enum: ["approved", "pending", "refused"], default: "pending" },
    schengenAppointmentDate: { type: String, default: "" },
    schengenCenter: { type: String, enum: ["", "sfax", "tunis"], default: "" },
    schengenOldVisaNumber: { type: String, default: "" },
    schengenOldVisaDate: { type: String, default: "" },
    schengenPassword: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Client", clientSchema);
