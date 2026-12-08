const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["invoice", "quote", "voucher", "contract"],
      required: true,
    },
    number: { type: String, required: true, trim: true },
    clientId: { type: String, default: "" },
    client: { type: String, default: "" },
    date: { type: String, required: true },
    amount: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ["paid", "pending", "generated"],
      default: "generated",
    },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
