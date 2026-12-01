import { Router } from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { badRequest } from "../errors.js";
import { requireVerified } from "../auth.js";
import { checkMessage } from "../validation.js";
import {
  addMessage,
  checkMessageRate,
  cleanMessage,
  conversationIdOf,
  getChatPartnerIds,
  getUnreadCounts,
  requireChat,
} from "../chat.js";
import { notify } from "../notify.js";
import { emitToUser, isViewingChat } from "../realtime.js";

const router = Router();
const PAGE_SIZE = 30;
const messageKey = (conversationId) => `message:${conversationId}`;

// GET /api/chat -> everyone you can chat with, latest conversation first:
// [{ partner, lastMessage: { text, senderId } | null, lastMessageAt, unread }]
router.get("/", async (req, res) => {
  const partnerIds = await getChatPartnerIds(req.userId);
  const [partners, conversations] = await Promise.all([
    User.find({ _id: { $in: partnerIds } }),
    Conversation.find({ _id: { $in: partnerIds.map((id) => conversationIdOf(req.userId, id)) } }),
  ]);
  const unreadOf = await getUnreadCounts(req.userId, conversations);
  const list = partners.map((partner) => {
    const id = conversationIdOf(req.userId, partner._id);
    const conversation = conversations.find((c) => c._id === id);
    return {
      partner,
      lastMessage: conversation ? conversation.lastMessage : null,
      lastMessageAt: conversation ? conversation.lastMessageAt : null,
      unread: unreadOf(id),
    };
  });
  list.sort(
    (a, b) => (b.lastMessageAt || "").localeCompare(a.lastMessageAt || "") || a.partner.name.localeCompare(b.partner.name)
  );
  res.json(list);
});

// GET /api/chat/:userId/messages?before=<seq> -> { messages (oldest first), hasMore, partnerReadSeq, myReadSeq }
router.get("/:userId/messages", async (req, res) => {
  const { userId: partnerId } = req.params;
  await requireChat(req.userId, partnerId);
  const before = Number.parseInt(req.query.before, 10);
  const conversationId = conversationIdOf(req.userId, partnerId);
  const [conversation, messages] = await Promise.all([
    Conversation.findById(conversationId),
    Message.find({ conversationId, ...(before > 0 ? { seq: { $lt: before } } : {}) })
      .sort({ seq: -1 })
      .limit(PAGE_SIZE + 1),
  ]);
  res.json({
    messages: messages.slice(0, PAGE_SIZE).reverse(),
    hasMore: messages.length > PAGE_SIZE,
    partnerReadSeq: conversation ? conversation.reads.get(partnerId) || 0 : 0,
    myReadSeq: conversation ? conversation.reads.get(req.userId) || 0 : 0,
  });
});

// POST /api/chat/:userId/messages { text } -> the message
router.post("/:userId/messages", requireVerified, async (req, res) => {
  const { userId: partnerId } = req.params;
  const problem = checkMessage(req.body.text);
  if (problem) throw badRequest(problem);
  const text = cleanMessage(req.body.text);
  const cleanProblem = checkMessage(text); // cleaning can empty it, or (rarely) make it longer
  if (cleanProblem) throw badRequest(cleanProblem);
  await requireChat(req.userId, partnerId);
  checkMessageRate(req.userId);

  const message = await addMessage(req.userId, partnerId, text);
  emitToUser(partnerId, "chat:message", { partnerId: req.userId, message });
  emitToUser(req.userId, "chat:message", { partnerId, message }); // their other tabs
  if (!isViewingChat(partnerId, req.userId)) {
    // One per conversation, without the message itself.
    await notify(partnerId, "message", { actorId: req.userId, key: messageKey(message.conversationId), renew: true });
  }
  res.status(201).json(message);
});

// POST /api/chat/:userId/read { seq } -> you've read everything up to this message
router.post("/:userId/read", async (req, res) => {
  const { userId: partnerId } = req.params;
  const { seq } = req.body;
  if (!Number.isInteger(seq) || seq < 1) throw badRequest("Invalid message number.");
  await requireChat(req.userId, partnerId);
  const conversationId = conversationIdOf(req.userId, partnerId);
  // Only numbers that exist, and never backwards.
  const updated = await Conversation.updateOne(
    { _id: conversationId, seq: { $gte: seq } },
    { $max: { [`reads.${req.userId}`]: seq } }
  );
  if (updated.modifiedCount > 0) {
    emitToUser(partnerId, "chat:read", { partnerId: req.userId, seq });
    emitToUser(req.userId, "chat:changed");
  }
  const notifications = await Notification.updateOne({ userId: req.userId, key: messageKey(conversationId), read: false }, { read: true });
  if (notifications.modifiedCount > 0) emitToUser(req.userId, "notifications:changed");
  res.json({ ok: true });
});

export default router;
