import mongoose from "mongoose";

// Stripe events already handled. Stripe may send the same one more than once.
const stripeEventSchema = new mongoose.Schema(
  { _id: { type: String }, createdAt: { type: Date, default: Date.now, expires: "60d" } },
  { versionKey: false }
);

export default mongoose.model("StripeEvent", stripeEventSchema);
