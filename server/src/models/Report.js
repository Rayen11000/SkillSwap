import mongoose from "mongoose";
import { schemaOptions, idField } from "./shared.js";
import { REPORT_REASONS, REPORT_STATUSES } from "../constants.js";

const reportSchema = new mongoose.Schema(
  {
    _id: idField("rp"),
    reporterId: { type: String, required: true },
    reportedId: { type: String, required: true, index: true },
    reason: { type: String, enum: REPORT_REASONS.map((r) => r.value), required: true },
    description: { type: String, required: true, maxlength: 1000 },
    status: { type: String, enum: REPORT_STATUSES, default: "open" },
    createdAt: { type: String, required: true }, // ISO string
    closedBy: { type: String, default: null }, // admin id
    closedAt: { type: String, default: null },
  },
  schemaOptions
);

reportSchema.index({ status: 1, createdAt: -1 });
// One open report per pair.
reportSchema.index({ reporterId: 1, reportedId: 1 }, { unique: true, partialFilterExpression: { status: "open" } });

export default mongoose.model("Report", reportSchema);
