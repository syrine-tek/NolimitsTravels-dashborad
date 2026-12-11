const mongoose = require("mongoose");

const cashbookEntrySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    category: { type: String, required: true, trim: true },
    agent: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    person: { type: String, default: "" },
    paymentMethod: { type: String, default: "" },
    amount: { type: Number, required: true, min: 0.001 },
    reference: { type: String, default: "", trim: true },
    transferReference: { type: String, default: "", trim: true },
    observations: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CashbookEntry", cashbookEntrySchema);
