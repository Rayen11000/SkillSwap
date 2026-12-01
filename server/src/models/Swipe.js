import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

// One swipe: `from` liked (right) or passed (left) on `to`. Never shown to `to` unless both liked.
const swipeSchema = new mongoose.Schema(
  {
    _id: idField("sw"),
    from: { type: String, required: true },
    to: { type: String, required: true },
    liked: { type: Boolean, required: true },
    createdAt: { type: String, required: true }, // ISO string
  },
  schemaOptions
);

swipeSchema.index({ from: 1, to: 1 }, { unique: true });
swipeSchema.index({ to: 1, liked: 1 });

export default mongoose.model("Swipe", swipeSchema);
