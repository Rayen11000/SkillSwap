import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

// email and passwordHash are private: they are never included in API responses
// (passwordHash isn't even loaded unless a query asks for it with .select("+passwordHash")).
const userOptions = {
  ...schemaOptions,
  toJSON: {
    transform(doc, ret) {
      const { _id, email, passwordHash, ...rest } = ret;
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
    skillsToTeach: { type: [String], default: [] },
    skillsToLearn: { type: [String], default: [] },
    location: { type: String, default: "" },
    joinedAt: { type: String, required: true }, // "YYYY-MM-DD"
  },
  userOptions
);

export default mongoose.model("User", userSchema);
