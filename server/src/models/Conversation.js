import mongoose from "mongoose";

// One chat between two people. _id is both user ids, sorted and joined ("u1:u2"), so a pair has exactly one.
// Messages are numbered 1, 2, 3... (seq); reads says up to which number each person has read.
const conversationSchema = new mongoose.Schema(
  {
    _id: { type: String },
    participants: { type: [String], required: true, index: true },
    seq: { type: Number, default: 0 },
    reads: { type: Map, of: Number, default: {} },
    lastMessage: { type: { text: String, senderId: String }, default: null, _id: false },
    lastMessageAt: { type: String, default: null }, // ISO string
  },
  { versionKey: false }
);

export default mongoose.model("Conversation", conversationSchema);
