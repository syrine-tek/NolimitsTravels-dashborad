const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["invoice", "quote", "voucher", "contract", "other"],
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
    attachment: {
      name: { type: String, trim: true, maxlength: 255 },
      mimeType: {
        type: String,
        enum: ["application/pdf", "image/png", "image/jpeg", "image/webp"],
      },
      dataUrl: {
        type: String,
        maxlength: 7000000,
        match: /^data:(?:application\/pdf|image\/(?:png|jpeg|webp));base64,[A-Za-z0-9+/]+={0,2}$/,
      },
    },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
