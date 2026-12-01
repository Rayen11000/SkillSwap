import { Router } from "express";
import Review from "../models/Review.js";
import Session from "../models/Session.js";
import { HttpError, badRequest } from "../errors.js";
import { checkReview } from "../validation.js";

const router = Router();

// GET /api/reviews -> all reviews (they're public on profiles and match cards)
router.get("/", async (req, res) => {
  res.json(await Review.find().sort({ createdAt: -1 }));
});

// POST /api/reviews { sessionId, rating, comment } -> the reviewee is the other participant
router.post("/", async (req, res) => {
  const { sessionId, rating, comment } = req.body;
  const session = await Session.findById(sessionId);
  if (!session) throw new HttpError(404, "Session not found.");
  if (!session.participants.includes(req.userId)) throw new HttpError(403, "You're not part of this session.");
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
  res.status(201).json(review);
});

export default router;
