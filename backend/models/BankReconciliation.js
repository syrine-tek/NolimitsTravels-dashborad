const mongoose = require("mongoose");

const bankReconciliationSchema = new mongoose.Schema(
  {
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "BankAccount", required: true },
    periodMode: { type: String, enum: ["month", "year"], required: true },
    period: { type: String, required: true, trim: true },
    statementOpeningBalance: { type: Number, required: true },
    statementClosingBalance: { type: Number, required: true },
    recordedIncome: { type: Number, required: true, default: 0 },
    recordedExpense: { type: Number, required: true, default: 0 },
    calculatedClosingBalance: { type: Number, required: true },
    difference: { type: Number, required: true },
    reconciled: { type: Boolean, required: true, default: false },
    confirmedCount: { type: Number, default: 0 },
    pendingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

bankReconciliationSchema.index({ accountId: 1, periodMode: 1, period: 1 }, { unique: true });

module.exports = mongoose.model("BankReconciliation", bankReconciliationSchema);
