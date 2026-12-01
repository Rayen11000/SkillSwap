import { Router } from "express";
import Session from "../models/Session.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { checkSession, getTodayISO } from "../validation.js";
import { getHiddenUserIds, requireVisible } from "../visibility.js";
import { notify } from "../notify.js";
import { dataChanged } from "../realtime.js";

const router = Router();
const partnerOf = (participants, userId) => participants.find((id) => id !== userId);

// GET /api/sessions -> sessions the current user takes part in
router.get("/", async (req, res) => {
  const hidden = await getHiddenUserIds(req.userId);
  res.json(await Session.find({ participants: { $eq: req.userId, $nin: [...hidden] } }));
});

// POST /api/sessions { requestId, date, time, format, location, link }
router.post("/", async (req, res) => {
  const { requestId, date, time, format, location, link } = req.body;
  requireId(requestId);
  const request = await ExchangeRequest.findById(requestId);
  if (!request) throw new HttpError(404, "Request not found.");
  if (request.fromUserId !== req.userId && request.toUserId !== req.userId) {
    throw new HttpError(403, "You're not part of this exchange.");
  }
  await requireVisible(req.userId, partnerOf([request.fromUserId, request.toUserId], req.userId));
  if (request.status !== "accepted") throw badRequest("Only accepted requests can be scheduled.");
  if (await Session.exists({ requestId, status: "upcoming" })) {
    throw new HttpError(409, "This exchange already has an upcoming session.");
  }
  const problem = checkSession({ date, time, format, location, link });
  if (problem) throw badRequest(problem);

  const session = await Session.create({
    requestId,
    type: request.type,
    participants: [request.fromUserId, request.toUserId],
    date,
    time,
    format,
    location: format === "in-person" ? location.trim() : null,
    link: format === "online" ? link.trim() : null,
    status: "upcoming",
  });
  const partnerId = partnerOf(session.participants, req.userId);
  await notify(partnerId, "session_scheduled", { actorId: req.userId, date, time });
  dataChanged(partnerId);
  res.status(201).json(session);
});

// PATCH /api/sessions/:id { status: "completed" } -> mark as done once the day has come
router.patch("/:id", async (req, res) => {
  if (req.body.status !== "completed") throw badRequest("Sessions can only be marked as completed.");
  const session = await Session.findById(req.params.id);
  if (!session) throw new HttpError(404, "Session not found.");
  if (!session.participants.includes(req.userId)) throw new HttpError(403, "You're not part of this session.");
  await requireVisible(req.userId, partnerOf(session.participants, req.userId));
  if (session.status !== "upcoming") throw new HttpError(409, "This session is already done.");
  if (session.date > getTodayISO()) throw badRequest("You can mark a session as done once its day has come.");

  session.status = "completed";
  await session.save();
  dataChanged(partnerOf(session.participants, req.userId));
  res.json(session);
});

export default router;
