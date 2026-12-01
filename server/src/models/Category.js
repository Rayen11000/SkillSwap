import mongoose from "mongoose";
import { schemaOptions } from "./shared.js";

// _id is the category name, e.g. "Music". `order` keeps the display order.
const categorySchema = new mongoose.Schema(
  { _id: { type: String }, order: { type: Number, required: true } },
  schemaOptions
);

export default mongoose.model("Category", categorySchema);
