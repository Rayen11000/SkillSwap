// Who may chat, and the messages themselves.
import Conversation from "./models/Conversation.js";
import ExchangeRequest from "./models/ExchangeRequest.js";
import Message from "./models/Message.js";
import Swipe from "./models/Swipe.js";
import { HttpError } from "./errors.js";
import { getHiddenUserIds } from "./visibility.js";
import { isMutualLike } from "./swiping.js";

export const conversationIdOf = (userA, userB) => [userA, userB].sort().join(":");

// Throws 404 unless both have an accepted request or liked each other, and neither is hidden from the other.
export async function requireChat(userId, partnerId) {
  const notFound = new HttpError(404, "This conversation isn't available.");
  if (userId === partnerId) throw notFound;
  const hidden = await getHiddenUserIds(userId);
  if (hidden.has(partnerId)) throw notFound;
  const accepted = await ExchangeRequest.exists({
    status: "accepted",
    $or: [
      { fromUserId: userId, toUserId: partnerId },
      { fromUserId: partnerId, toUserId: userId },
    ],
  });
  if (!accepted && !(await isMutualLike(userId, partnerId))) throw notFound;
}

// Ids of everyone this user may chat with.
export async function getChatPartnerIds(userId) {
  const [hidden, requests, liked] = await Promise.all([
    getHiddenUserIds(userId),
    ExchangeRequest.find({ status: "accepted", $or: [{ fromUserId: userId }, { toUserId: userId }] }),
    Swipe.distinct("to", { from: userId, liked: true }),
  ]);
  const likedBack = await Swipe.distinct("from", { from: { $in: liked }, to: userId, liked: true });
  const ids = new Set([...requests.map((r) => (r.fromUserId === userId ? r.toUserId : r.fromUserId)), ...likedBack]);
  return [...ids].filter((id) => id !== userId && !hidden.has(id));
}

// How many messages from the other person each conversation has after the last one read: unreadOf(conversationId)
export async function getUnreadCounts(userId, conversations) {
  if (conversations.length === 0) return () => 0;
  const rows = await Message.aggregate([
    {
      $match: {
        senderId: { $ne: userId },
        $or: conversations.map((c) => ({ conversationId: c._id, seq: { $gt: c.reads.get(userId) || 0 } })),
      },
    },
    { $group: { _id: "$conversationId", count: { $sum: 1 } } },
  ]);
  return (id) => (rows.find((row) => row._id === id) || { count: 0 }).count;
}

// Plain text only: removes control characters (line breaks and tabs stay) and the invisible ones that
// reverse text direction, which can disguise what a message says.
export function cleanMessage(text) {
  return text
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

export async function addMessage(senderId, partnerId, text) {
  const _id = conversationIdOf(senderId, partnerId);
  const createdAt = new Date().toISOString();
  const take = () =>
    Conversation.findOneAndUpdate(
      { _id },
      { $inc: { seq: 1 }, $setOnInsert: { participants: [senderId, partnerId].sort() } },
      { upsert: true, returnDocument: "after" }
    );
  // Two first messages at the same moment: one creates the conversation, the other tries again.
  const { seq } = await take().catch((error) => {
    if (error.code !== 11000) throw error;
    return take();
  });
  const message = await Message.create({ conversationId: _id, seq, senderId, text, createdAt });
  // Writing means having read. $max: two messages at once never move anything backwards.
  await Conversation.updateOne({ _id }, { $max: { [`reads.${senderId}`]: seq } });
  await Conversation.updateOne({ _id, seq }, { lastMessage: { text, senderId }, lastMessageAt: createdAt });
  return message;
}

// Simple in-memory limit: 30 messages a minute per person.
const recent = new Map();
export function checkMessageRate(userId) {
  const now = Date.now();
  const times = (recent.get(userId) || []).filter((time) => now - time < 60_000);
  if (times.length >= 30) throw new HttpError(429, "You're sending messages very fast. Wait a moment.");
  recent.set(userId, [...times, now]);
}
setInterval(() => {
  for (const [userId, times] of recent) if (Date.now() - times[times.length - 1] > 60_000) recent.delete(userId);
}, 60_000).unref();
