import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";
import { LANGUAGES, LEVELS } from "../constants.js";

// One skill a user teaches or learns. The name and category come from the Skill with this id.
// language: what the session is held in.
const skillEntrySchema = new mongoose.Schema(
  {
    skillId: { type: String, required: true },
    language: { type: String, enum: LANGUAGES, required: true },
    level: { type: String, enum: LEVELS, required: true },
  },
  { _id: false }
);

// email, passwordHash, role, banned and undoableSwipeId are private: they are never included in API responses
// (passwordHash isn't even loaded unless a query asks for it with .select("+passwordHash")).
const userOptions = {
  ...schemaOptions,
  toJSON: {
    transform(doc, ret) {
      const { _id, email, passwordHash, role, banned, undoableSwipeId, ...rest } = ret;
      return { id: _id, ...rest };
    },
  },
};

const userSchema = new mongoose.Schema(
  {
    _id: idField("u"),
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    bio: { type: String, default: "", maxlength: 280 },
    photo: { type: String, default: "" },
    skillsToTeach: { type: [skillEntrySchema], default: [] },
    skillsToLearn: { type: [skillEntrySchema], default: [] },
    location: { type: String, default: "" },
    // Only the seed creates admins; no route sets this.
    role: { type: String, enum: ["user", "admin"], default: "user", index: true },
    banned: { type: Boolean, default: false, index: true },
    undoableSwipeId: { type: String, default: null }, // the most recent swipe, until it's undone
    joinedAt: { type: String, required: true }, // "YYYY-MM-DD"
  },
  userOptions
);

// Used to find practice partners.
userSchema.index({ "skillsToLearn.skillId": 1, "skillsToLearn.language": 1 });

export default mongoose.model("User", userSchema);
