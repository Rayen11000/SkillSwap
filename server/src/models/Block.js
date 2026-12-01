import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

// blockerId doesn't want any contact with blockedId. It hides both from each other.
const blockSchema = new mongoose.Schema(
  {
    _id: idField("b"),
    blockerId: { type: String, required: true },
    blockedId: { type: String, required: true, index: true },
    createdAt: { type: String, required: true }, // ISO string
  },
  schemaOptions
);

blockSchema.index({ blockerId: 1, blockedId: 1 }, { unique: true });

export default mongoose.model("Block", blockSchema);
