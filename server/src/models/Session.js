import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";
import { REQUEST_TYPES } from "../constants.js";

// `location` is set for in-person sessions, `link` for online ones; the other is null.
const sessionSchema = new mongoose.Schema(
  {
    _id: idField("se"),
    requestId: { type: String, required: true, index: true },
    type: { type: String, enum: REQUEST_TYPES, default: "swap" }, // copied from the request
    participants: { type: [String], required: true, index: true },
    date: { type: String, required: true }, // "YYYY-MM-DD"
    time: { type: String, required: true }, // "HH:MM"
    format: { type: String, enum: ["online", "in-person"], required: true },
    location: { type: String, default: null },
    link: { type: String, default: null },
    status: { type: String, enum: ["upcoming", "completed", "cancelled"], default: "upcoming" },
    cancelledBy: { type: String, default: null }, // null when it ended with a block or ban
    cancelReason: { type: String, default: "", maxlength: 200 },
  },
  schemaOptions
);

// Used to send reminders.
sessionSchema.index({ status: 1, date: 1 });

export default mongoose.model("Session", sessionSchema);
