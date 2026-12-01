import { Router } from "express";
import Block from "../models/Block.js";
import User from "../models/User.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { createId } from "../models/shared.js";
import { dataChanged } from "../realtime.js";
import { cancelUpcomingSessions } from "../cancelSessions.js";

const router = Router();

// GET /api/blocks -> people the current user blocked: [{ id, name, photo, blockedAt }]
router.get("/", async (req, res) => {
  const blocks = await Block.find({ blockerId: req.userId }).sort({ createdAt: -1 });
  const users = await User.find({ _id: { $in: blocks.map((b) => b.blockedId) } });
  const list = blocks.flatMap((block) => {
    const user = users.find((u) => u._id === block.blockedId);
    return user ? [{ id: user._id, name: user.name, photo: user.photo, blockedAt: block.createdAt }] : [];
  });
  res.json(list);
});

// POST /api/blocks { userId } -> block someone. Blocking twice is fine.
router.post("/", async (req, res) => {
  const { userId } = req.body;
  requireId(userId);
  if (userId === req.userId) throw badRequest("You can't block yourself.");
  const user = await User.findById(userId);
  if (!user || user.role === "admin") throw new HttpError(404, "User not found.");
  await Block.updateOne(
    { blockerId: req.userId, blockedId: user._id },
    { $setOnInsert: { _id: createId("b"), createdAt: new Date().toISOString() } },
    { upsert: true }
  );
  await cancelUpcomingSessions(req.userId, user._id);
  dataChanged(user._id);
  res.status(201).json({ ok: true });
});

// DELETE /api/blocks/:userId -> unblock. Everything hidden by the block comes back (cancelled sessions stay cancelled).
router.delete("/:userId", async (req, res) => {
  const { deletedCount } = await Block.deleteOne({ blockerId: req.userId, blockedId: req.params.userId });
  if (deletedCount > 0) dataChanged(req.params.userId);
  res.json({ ok: true });
});

export default router;
