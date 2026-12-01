import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

const skillSchema = new mongoose.Schema(
  {
    _id: idField("s"),
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
  },
  schemaOptions
);

export default mongoose.model("Skill", skillSchema);
