const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["hotel", "booking", "flight"], required: true },
    clientId: { type: String, required: true },
    clientName: { type: String, default: "" },
    confirmationNumber: { type: String, default: "" },
    provider: { type: String, default: "" },
    origin: { type: String, default: "" },
    destination: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    travelers: { type: String, default: "" },
    amount: { type: Number, min: 0, default: 0 },
    paymentStatus: { type: String, enum: ["paid", "unpaid"], default: "unpaid" },
    status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
    confirmationDate: { type: String, default: "" },
    cancellationDate: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reservation", reservationSchema);
