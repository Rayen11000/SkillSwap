import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

const notificationSchema = new mongoose.Schema(
  {
    _id: idField("n"),
    userId: { type: String, required: true },
    type: { type: String, required: true },
    actorId: { type: String, default: null }, // the person it's about, if any
    text: { type: String, required: true },
    page: { type: String, required: true }, // where a click goes
    key: { type: String }, // at most one notification per user and key (reminders, one per conversation...)
    read: { type: Boolean, default: false },
    createdAt: { type: Date, required: true, expires: "90d" }, // MongoDB deletes old ones by itself
  },
  schemaOptions
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, key: 1 }, { unique: true, partialFilterExpression: { key: { $type: "string" } } });

export default mongoose.model("Notification", notificationSchema);
