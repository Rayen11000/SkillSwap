import { Router } from "express";
import ExchangeRequest from "../models/ExchangeRequest.js";
import User from "../models/User.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { checkRequestMessage } from "../validation.js";
import { getPracticeSkills } from "../matching.js";
import { REQUEST_TYPES } from "../constants.js";
import { getHiddenUserIds, requireVisible } from "../visibility.js";
import { isMutualLike } from "../swiping.js";
import { premiumRequired, requireVerified } from "../auth.js";
import { consume } from "../usage.js";
import { notify } from "../notify.js";
import { dataChanged } from "../realtime.js";

const router = Router();
const involving = (userId) => ({ $or: [{ fromUserId: userId }, { toUserId: userId }] });

// GET /api/requests -> requests the current user sent or received
router.get("/", async (req, res) => {
  const hidden = [...(await getHiddenUserIds(req.userId))];
  const visible = { fromUserId: { $nin: hidden }, toUserId: { $nin: hidden } };
  res.json(await ExchangeRequest.find({ ...involving(req.userId), ...visible }).sort({ createdAt: -1 }));
});

const hasSkill = (list, skillId) => list.some((entry) => entry.skillId === skillId);

// Returns why these skills don't work for a swap / practice between the two users, or null.
function checkRequestSkills(type, me, partner, skillOffered, skillWanted) {
  if (type === "practice") {
    const shared = getPracticeSkills(me, partner).some((s) => s.skillId === skillWanted);
    if (skillOffered !== skillWanted || !shared) {
      return "Pick a skill you're both learning in the same language, at a similar level.";
    }
    return null;
  }
  if (!hasSkill(me.skillsToTeach, skillOffered) || !hasSkill(partner.skillsToLearn, skillOffered)) {
    return "Pick a skill you teach that they want to learn.";
  }
  if (!hasSkill(partner.skillsToTeach, skillWanted) || !hasSkill(me.skillsToLearn, skillWanted)) {
    return "Pick a skill they teach that you want to learn.";
  }
  return null;
}

// POST /api/requests { toUserId, type, skillOffered, skillWanted, message, source }
// Practice requests are Premium to send (anyone can accept). Free users send 3 swap requests a day.
// source "swipe": sent from the swipe flow, which needs both people to have liked each other.
// type: "swap" (default) or "practice" (skillOffered and skillWanted are the same skill)
router.post("/", requireVerified, async (req, res) => {
  const { toUserId, type = "swap", skillOffered, skillWanted, message, source } = req.body;
  if (!REQUEST_TYPES.includes(type)) throw badRequest("Type must be swap or practice.");
  if (type === "practice" && !req.isPremium) throw premiumRequired("Practice sessions are part of Premium.");
  if (source !== undefined && source !== "swipe") throw badRequest("Unknown source.");
  requireId(toUserId);
  if (toUserId === req.userId) throw badRequest("You can't send a request to yourself.");

  const [me, partner] = await Promise.all([User.findById(req.userId), User.findById(toUserId)]);
  if (!me || !partner) throw new HttpError(404, "User not found.");
  await requireVisible(req.userId, partner._id);
  if (source === "swipe" && (type !== "swap" || !(await isMutualLike(req.userId, partner._id)))) {
    throw new HttpError(403, "You can send a request from here once you've both liked each other.");
  }

  const problem = checkRequestSkills(type, me, partner, skillOffered, skillWanted) || checkRequestMessage(message);
  if (problem) throw badRequest(problem);

  // Same rule as canRequestExchange on the client: only when there's no open request of this type between the pair.
  const latest = await ExchangeRequest.findOne({
    // Older requests have no type: they are swaps.
    type: type === "practice" ? "practice" : { $ne: "practice" },
    $or: [
      { fromUserId: req.userId, toUserId },
      { fromUserId: toUserId, toUserId: req.userId },
    ],
  }).sort({ createdAt: -1 });
  if (latest && latest.status !== "rejected") {
    throw new HttpError(409, `You already have a ${latest.status} ${type} request with ${partner.name}.`);
  }

  const giveBack = req.isPremium ? null : await consume(req.userId, "requests");
  try {
    const request = await ExchangeRequest.create({
      fromUserId: req.userId,
      toUserId,
      type,
      skillOffered,
      skillWanted,
      message: message.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    await notify(partner._id, "request_new", { actorId: req.userId, type });
    dataChanged(partner._id);
    res.status(201).json(request);
  } catch (error) {
    if (giveBack) await giveBack();
    throw error;
  }
});

// PATCH /api/requests/:id { status: "accepted" | "rejected" } -> receiver answers a pending request
router.patch("/:id", async (req, res) => {
  const { status } = req.body;
  if (status !== "accepted" && status !== "rejected") throw badRequest("Status must be accepted or rejected.");
  const request = await ExchangeRequest.findById(req.params.id);
  if (!request) throw new HttpError(404, "Request not found.");
  if (request.toUserId !== req.userId) throw new HttpError(403, "Only the person who received this request can answer it.");
  await requireVisible(req.userId, request.fromUserId);
  if (request.status !== "pending") throw new HttpError(409, "This request has already been answered.");

  // The condition makes two answers at once count only once.
  const answered = await ExchangeRequest.findOneAndUpdate(
    { _id: request._id, status: "pending" },
    { status },
    { returnDocument: "after" }
  );
  if (!answered) throw new HttpError(409, "This request has already been answered.");
  await notify(request.fromUserId, status === "accepted" ? "request_accepted" : "request_declined", {
    actorId: req.userId,
    type: request.type,
  });
  dataChanged(request.fromUserId);
  res.json(answered);
});

export default router;
