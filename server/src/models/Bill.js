import mongoose from "mongoose";
import { formatIstDate } from "../utils/date.js";

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0.01 },
    paidAt: { type: Date, required: true },
    dueDate: { type: Date, required: true },
  },
  { _id: false },
);

const billSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
    dueDate: { type: Date, required: true },
    frequency: {
      type: String,
      required: true,
      enum: ["one-time", "monthly", "yearly"],
    },
    status: { type: String, required: true, enum: ["active", "paid"], default: "active" },
    recurrenceAnchor: {
      day: { type: Number, required: true, min: 1, max: 31 },
      month: { type: Number, min: 1, max: 12 },
    },
    paymentHistory: { type: [paymentSchema], default: [] },
  },
  { timestamps: true },
);

billSchema.pre("validate", function setDefaultAnchor(next) {
  if (!this.recurrenceAnchor?.day && this.dueDate) {
    const [year, month, day] = formatIstDate(this.dueDate).split("-").map(Number);
    this.recurrenceAnchor = {
      day,
      ...(this.frequency === "yearly" ? { month } : {}),
    };
  }
  if (this.frequency !== "yearly" && this.recurrenceAnchor) {
    this.recurrenceAnchor.month = undefined;
  }
  next();
});

export default mongoose.model("Bill", billSchema);
