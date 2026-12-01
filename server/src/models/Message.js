import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

// Plain text. It's never treated as HTML anywhere.
const messageSchema = new mongoose.Schema(
  {
    _id: idField("m"),
    conversationId: { type: String, required: true },
    seq: { type: Number, required: true },
    senderId: { type: String, required: true },
    text: { type: String, required: true, maxlength: 2000 },
    createdAt: { type: String, required: true }, // ISO string
  },
  schemaOptions
);

// Paging, unread counts, and no two messages with the same number.
messageSchema.index({ conversationId: 1, seq: -1 }, { unique: true });

export default mongoose.model("Message", messageSchema);
