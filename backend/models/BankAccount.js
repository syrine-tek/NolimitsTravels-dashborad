const mongoose = require("mongoose");

const bankAccountSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    bankName: { type: String, default: "", trim: true },
    accountNumber: { type: String, default: "", trim: true },
    iban: { type: String, default: "", trim: true },
    openingBalance: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BankAccount", bankAccountSchema);
