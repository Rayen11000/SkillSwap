import mongoose from "mongoose";

// How often a free user did something today. _id is "<userId>:<YYYY-MM-DD>:<kind>".
// MongoDB deletes old rows by itself.
const dailyUsageSchema = new mongoose.Schema(
  {
    _id: { type: String },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false }
);

dailyUsageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("DailyUsage", dailyUsageSchema);
