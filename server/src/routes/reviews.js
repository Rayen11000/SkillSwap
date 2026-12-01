import { Router } from "express";
import Review from "../models/Review.js";
import Session from "../models/Session.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { checkReview } from "../validation.js";
import { getHiddenUserIds, requireVisible } from "../visibility.js";
import { notify } from "../notify.js";
import { dataChanged } from "../realtime.js";

const router = Router();

// GET /api/reviews -> reviews about everyone this user can see. A hidden person's review still counts
// towards the rating, but without its text or author.
router.get("/", async (req, res) => {
  const hidden = await getHiddenUserIds(req.userId);
  const reviews = await Review.find({ revieweeId: { $nin: [...hidden] } }).sort({ createdAt: -1 });
  res.json(reviews.map((r) => (hidden.has(r.reviewerId) ? { ...r.toJSON(), reviewerId: null, comment: "" } : r)));
});

// POST /api/reviews { sessionId, rating, comment } -> the reviewee is the other participant
router.post("/", async (req, res) => {
  const { sessionId, rating, comment } = req.body;
  requireId(sessionId);
  const session = await Session.findById(sessionId);
  if (!session) throw new HttpError(404, "Session not found.");
  if (!session.participants.includes(req.userId)) throw new HttpError(403, "You're not part of this session.");
  await requireVisible(req.userId, session.participants.find((id) => id !== req.userId));
  if (session.status !== "completed") throw badRequest("You can review a session once it's marked as done.");
  if (await Review.exists({ sessionId, reviewerId: req.userId })) {
    throw new HttpError(409, "You've already reviewed this session.");
  }
  const problem = checkReview({ rating, comment });
  if (problem) throw badRequest(problem);

  const review = await Review.create({
    sessionId,
    reviewerId: req.userId,
    revieweeId: session.participants.find((id) => id !== req.userId),
    rating,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  });
  await notify(review.revieweeId, "review", { actorId: req.userId });
  dataChanged(review.revieweeId);
  res.status(201).json(review);
});

export default router;
