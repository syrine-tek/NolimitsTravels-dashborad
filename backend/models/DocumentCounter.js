const mongoose = require("mongoose");

const documentCounterSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["invoice", "quote"], required: true },
    year: { type: Number, required: true },
    sequence: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

documentCounterSchema.index({ type: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("DocumentCounter", documentCounterSchema);
