import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";

// skillOffered = what fromUser teaches; skillWanted = what fromUser wants to learn.
const requestSchema = new mongoose.Schema(
  {
    _id: idField("r"),
    fromUserId: { type: String, required: true, index: true },
    toUserId: { type: String, required: true, index: true },
    skillOffered: { type: String, required: true },
    skillWanted: { type: String, required: true },
    message: { type: String, required: true, maxlength: 300 },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
    createdAt: { type: String, required: true }, // ISO string
  },
  schemaOptions
);

export default mongoose.model("ExchangeRequest", requestSchema);
