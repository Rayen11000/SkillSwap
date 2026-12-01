import { Router } from "express";
import Session from "../models/Session.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import { HttpError, badRequest } from "../errors.js";
import { checkSession, getTodayISO } from "../validation.js";

const router = Router();

// GET /api/sessions -> sessions the current user takes part in
router.get("/", async (req, res) => {
  res.json(await Session.find({ participants: req.userId }));
});

// POST /api/sessions { requestId, date, time, format, location, link }
router.post("/", async (req, res) => {
  const { requestId, date, time, format, location, link } = req.body;
  const request = await ExchangeRequest.findById(requestId);
  if (!request) throw new HttpError(404, "Request not found.");
  if (request.fromUserId !== req.userId && request.toUserId !== req.userId) {
    throw new HttpError(403, "You're not part of this exchange.");
  }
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
  res.status(201).json(session);
});

// PATCH /api/sessions/:id { status: "completed" } -> mark as done once the day has come
router.patch("/:id", async (req, res) => {
  if (req.body.status !== "completed") throw badRequest("Sessions can only be marked as completed.");
  const session = await Session.findById(req.params.id);
  if (!session) throw new HttpError(404, "Session not found.");
  if (!session.participants.includes(req.userId)) throw new HttpError(403, "You're not part of this session.");
  if (session.status !== "upcoming") throw new HttpError(409, "This session is already done.");
  if (session.date > getTodayISO()) throw badRequest("You can mark a session as done once its day has come.");

  session.status = "completed";
  await session.save();
  res.json(session);
});

export default router;
