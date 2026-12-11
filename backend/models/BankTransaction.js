const mongoose = require("mongoose");

const bankTransactionSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    reference: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    type: { type: String, enum: ["income", "expense"], required: true },
    category: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0.001 },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "BankAccount", required: true },
    person: { type: String, default: "", trim: true },
    agent: { type: String, default: "", trim: true },
    transactionNumber: { type: String, default: "", trim: true },
    supportingDocument: { type: String, default: "", maxlength: 700000 },
    status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "confirmed" },
    reconciled: { type: Boolean, default: false },
    observations: { type: String, default: "" },
    transferReference: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

bankTransactionSchema.index({ accountId: 1, date: 1 });
bankTransactionSchema.index({ reference: 1 }, { unique: true });
bankTransactionSchema.index({ transferReference: 1 });

module.exports = mongoose.model("BankTransaction", bankTransactionSchema);
