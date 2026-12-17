import mongoose from "mongoose";

// One row per logged-in browser. _id is the session id (sid) inside the login JWT. The JWT only works
// while its row exists, so deleting rows ends logins at once (logout, ban, password reset). A database
// leak alone gives no working logins: a token also needs JWT_SECRET. MongoDB deletes rows once expiresAt passes.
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
