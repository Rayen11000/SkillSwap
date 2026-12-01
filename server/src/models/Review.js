import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

const reviewSchema = new mongoose.Schema(
  {
    _id: idField("rv"),
    sessionId: { type: String, required: true },
    reviewerId: { type: String, required: true },
    revieweeId: { type: String, required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 280 },
    createdAt: { type: String, required: true }, // ISO string
  },
  schemaOptions
);

// One review per person per session, enforced by the database too.
reviewSchema.index({ sessionId: 1, reviewerId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
