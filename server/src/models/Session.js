import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

// `location` is set for in-person sessions, `link` for online ones; the other is null.
const sessionSchema = new mongoose.Schema(
  {
    _id: idField("se"),
    requestId: { type: String, required: true, index: true },
    participants: { type: [String], required: true, index: true },
    date: { type: String, required: true }, // "YYYY-MM-DD"
    time: { type: String, required: true }, // "HH:MM"
    format: { type: String, enum: ["online", "in-person"], required: true },
    location: { type: String, default: null },
    link: { type: String, default: null },
    status: { type: String, enum: ["upcoming", "completed"], default: "upcoming" },
  },
  schemaOptions
);

export default mongoose.model("Session", sessionSchema);
