import mongoose from "mongoose";

// A link sent by email. _id is a SHA-256 hash of the token in the link, so a database leak doesn't give away
// working links. Used once, then deleted; MongoDB deletes expired ones by itself.
const emailTokenSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    type: { type: String, enum: ["verify", "reset"], required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false }
);

emailTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("EmailToken", emailTokenSchema);
