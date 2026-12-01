import { Router } from "express";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { emitToUser } from "../realtime.js";
import { getHiddenUserIds } from "../visibility.js";

const router = Router();
const LIMIT = 30;

// GET /api/notifications -> { items (newest first), unread }. Ones about hidden people are left out.
router.get("/", async (req, res) => {
  const hidden = [...(await getHiddenUserIds(req.userId))];
  const filter = { userId: req.userId, actorId: { $nin: hidden } };
  const [items, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1, _id: -1 }).limit(LIMIT),
    Notification.countDocuments({ ...filter, read: false }),
  ]);
  const actors = await User.find({ _id: { $in: items.map((n) => n.actorId).filter(Boolean) } });
  res.json({
    unread,
    items: items.map((n) => {
      const actor = actors.find((user) => user._id === n.actorId);
      return {
        id: n._id,
        type: n.type,
        text: n.text,
        page: n.page,
        read: n.read,
        createdAt: n.createdAt,
        actor: actor ? { id: actor._id, name: actor.name, photo: actor.photo } : null,
      };
    }),
  });
});

// POST /api/notifications/read-all, POST /api/notifications/:id/read -> your own ones only
router.post("/read-all", async (req, res) => {
  await Notification.updateMany({ userId: req.userId, read: false }, { read: true });
  emitToUser(req.userId, "notifications:changed");
  res.json({ ok: true });
});

router.post("/:id/read", async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, userId: req.userId }, { read: true });
  emitToUser(req.userId, "notifications:changed");
  res.json({ ok: true });
});

export default router;
