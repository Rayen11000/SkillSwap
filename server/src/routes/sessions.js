import { randomBytes } from "node:crypto";
import { Router } from "express";
import Session from "../models/Session.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { checkSession, checkSessionReason, getTodayISO } from "../validation.js";
import { cleanMessage } from "../chat.js";
import { getHiddenUserIds, requireVisible } from "../visibility.js";
import { notify } from "../notify.js";
import { dataChanged } from "../realtime.js";

const router = Router();
const JITSI = "https://meet.jit.si/SkillSwap-";
// Anyone who knows a Jitsi room's name can enter, so it can't be guessed.
const createMeetingLink = () => `${JITSI}${randomBytes(12).toString("hex")}`;

// The place or link to store for a checked draft. An online session without a link keeps its Jitsi room or gets one.
function getPlace({ format, location, link }, oldLink = null) {
  if (format === "in-person") return { location: location.trim(), link: null };
  const ownLink = (link || "").trim();
  if (ownLink) return { location: null, link: ownLink };
  return { location: null, link: oldLink && oldLink.startsWith(JITSI) ? oldLink : createMeetingLink() };
}

// One line, because it's shown inside a sentence.
const cleanReason = (reason) => cleanMessage(reason).replace(/\s+/g, " ");

// An upcoming session the current user is in, with a partner they can see.
async function findUpcoming(req) {
  const session = await Session.findById(req.params.id);
  if (!session) throw new HttpError(404, "Session not found.");
  if (!session.participants.includes(req.userId)) throw new HttpError(403, "You're not part of this session.");
  await requireVisible(req.userId, partnerOf(session.participants, req.userId));
  if (session.status !== "upcoming") throw new HttpError(409, "This session is already over.");
  return session;
}

const ALREADY_OVER = "This session was finished or cancelled in the meantime.";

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
    ...getPlace({ format, location, link }),
    status: "upcoming",
  });
  const partnerId = partnerOf(session.participants, req.userId);
  await notify(partnerId, "session_scheduled", { actorId: req.userId, date, time });
  dataChanged(partnerId);
  res.status(201).json(session);
});

// PUT /api/sessions/:id { date, time, format, location, link, reason } -> either person can change an upcoming session
router.put("/:id", async (req, res) => {
  const { date, time, format, location, link, reason = "" } = req.body;
  const problem = checkSession({ date, time, format, location, link }) || checkSessionReason(reason);
  if (problem) throw badRequest(problem);
  const old = await findUpcoming(req);

  const changes = { date, time, format, ...getPlace({ format, location, link }, old.link) };
  const isSame = Object.entries(changes).every(([field, value]) => old[field] === value);
  if (isSame) return res.json(old);
  // The condition stops an edit from landing on a session that was cancelled or finished a moment ago.
  const session = await Session.findOneAndUpdate({ _id: old._id, status: "upcoming" }, changes, { returnDocument: "after" });
  if (!session) throw new HttpError(409, ALREADY_OVER);
  const partnerId = partnerOf(session.participants, req.userId);
  await notify(partnerId, "session_edited", { actorId: req.userId, date, time, reason: cleanReason(reason) });
  dataChanged(partnerId);
  res.json(session);
});

// POST /api/sessions/:id/cancel { reason } -> either person can cancel an upcoming session
router.post("/:id/cancel", async (req, res) => {
  const { reason = "" } = req.body;
  const problem = checkSessionReason(reason);
  if (problem) throw badRequest(problem);
  const old = await findUpcoming(req);
  const session = await Session.findOneAndUpdate(
    { _id: old._id, status: "upcoming" },
    { status: "cancelled", cancelledBy: req.userId, cancelReason: cleanReason(reason) },
    { returnDocument: "after" }
  );
  if (!session) throw new HttpError(409, ALREADY_OVER);
  const partnerId = partnerOf(session.participants, req.userId);
  await notify(partnerId, "session_cancelled", { actorId: req.userId, date: session.date, reason: session.cancelReason });
  dataChanged(partnerId);
  res.json(session);
});

// PATCH /api/sessions/:id { status: "completed" } -> mark as done once the day has come
router.patch("/:id", async (req, res) => {
  if (req.body.status !== "completed") throw badRequest("Sessions can only be marked as completed.");
  const old = await findUpcoming(req);
  if (old.date > getTodayISO()) throw badRequest("You can mark a session as done once its day has come.");

  const session = await Session.findOneAndUpdate(
    { _id: old._id, status: "upcoming" },
    { status: "completed" },
    { returnDocument: "after" }
  );
  if (!session) throw new HttpError(409, ALREADY_OVER);
  dataChanged(partnerOf(session.participants, req.userId));
  res.json(session);
});

export default router;
