import { Router } from "express";
import ExchangeRequest from "../models/ExchangeRequest.js";
import User from "../models/User.js";
import { HttpError, badRequest } from "../errors.js";
import { checkRequestMessage } from "../validation.js";

const router = Router();
const involving = (userId) => ({ $or: [{ fromUserId: userId }, { toUserId: userId }] });

// GET /api/requests -> requests the current user sent or received
router.get("/", async (req, res) => {
  res.json(await ExchangeRequest.find(involving(req.userId)).sort({ createdAt: -1 }));
});

// POST /api/requests { toUserId, skillOffered, skillWanted, message }
router.post("/", async (req, res) => {
  const { toUserId, skillOffered, skillWanted, message } = req.body;
  if (toUserId === req.userId) throw badRequest("You can't send a request to yourself.");

  const [me, partner] = await Promise.all([User.findById(req.userId), User.findById(toUserId)]);
  if (!me || !partner) throw new HttpError(404, "User not found.");

  if (!me.skillsToTeach.includes(skillOffered) || !partner.skillsToLearn.includes(skillOffered)) {
    throw badRequest("Pick a skill you teach that they want to learn.");
  }
  if (!partner.skillsToTeach.includes(skillWanted) || !me.skillsToLearn.includes(skillWanted)) {
    throw badRequest("Pick a skill they teach that you want to learn.");
  }
  const problem = checkRequestMessage(message);
  if (problem) throw badRequest(problem);

  // Same rule as canRequestExchange on the client: only when there's no open request between the pair.
  const latest = await ExchangeRequest.findOne({
    $or: [
      { fromUserId: req.userId, toUserId },
      { fromUserId: toUserId, toUserId: req.userId },
    ],
  }).sort({ createdAt: -1 });
  if (latest && latest.status !== "rejected") {
    throw new HttpError(409, `You already have a ${latest.status} request with ${partner.name}.`);
  }

  const request = await ExchangeRequest.create({
    fromUserId: req.userId,
    toUserId,
    skillOffered,
    skillWanted,
    message: message.trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  res.status(201).json(request);
});

// PATCH /api/requests/:id { status: "accepted" | "rejected" } -> receiver answers a pending request
router.patch("/:id", async (req, res) => {
  const { status } = req.body;
  if (status !== "accepted" && status !== "rejected") throw badRequest("Status must be accepted or rejected.");
  const request = await ExchangeRequest.findById(req.params.id);
  if (!request) throw new HttpError(404, "Request not found.");
  if (request.toUserId !== req.userId) throw new HttpError(403, "Only the person who received this request can answer it.");
  if (request.status !== "pending") throw new HttpError(409, "This request has already been answered.");

  request.status = status;
  await request.save();
  res.json(request);
});

export default router;
