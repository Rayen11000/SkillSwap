import mongoose from "mongoose";

// One row per logged-in browser. _id is a SHA-256 hash of the cookie token, so a database leak
// doesn't give away working logins. MongoDB deletes rows automatically once expiresAt passes.
const authSessionSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false }
);

authSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("AuthSession", authSessionSchema);
