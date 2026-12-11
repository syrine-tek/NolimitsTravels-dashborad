const mongoose = require("mongoose");

const internalTransferSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    reference: { type: String, required: true, trim: true, unique: true },
    direction: { type: String, enum: ["cash-to-bank", "bank-to-cash"], required: true },
    amount: { type: Number, required: true, min: 0.001 },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "BankAccount", required: true },
    agent: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    observations: { type: String, default: "" },
    cashTransactionId: { type: mongoose.Schema.Types.ObjectId, ref: "CashbookEntry" },
    bankTransactionId: { type: mongoose.Schema.Types.ObjectId, ref: "BankTransaction" },
    status: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InternalTransfer", internalTransferSchema);
