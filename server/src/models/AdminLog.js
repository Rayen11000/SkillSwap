import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

// What an admin did, to what, and when. Rows are only ever added.
const adminLogSchema = new mongoose.Schema(
  {
    _id: idField("al"),
    adminId: { type: String, required: true },
    action: { type: String, required: true }, // e.g. "user.ban"
    targetId: { type: String, required: true },
    details: { type: String, default: "" },
    createdAt: { type: String, required: true, index: -1 }, // ISO string
  },
  schemaOptions
);

export default mongoose.model("AdminLog", adminLogSchema);
