import { Router } from "express";
import Report from "../models/Report.js";
import User from "../models/User.js";
import { HttpError, badRequest, requireId } from "../errors.js";
import { checkReport } from "../validation.js";

const router = Router();

// POST /api/reports { userId, reason, description } -> sends a report to the admins
router.post("/", async (req, res) => {
  const { userId, reason, description } = req.body;
  requireId(userId);
  if (userId === req.userId) throw badRequest("You can't report yourself.");
  const problem = checkReport({ reason, description });
  if (problem) throw badRequest(problem);
  // Works across blocks: you can report someone you blocked.
  const user = await User.findById(userId);
  if (!user || user.role === "admin") throw new HttpError(404, "User not found.");

  try {
    await Report.create({
      reporterId: req.userId,
      reportedId: user._id,
      reason,
      description: description.trim(),
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, "You've already reported this person. An admin will look at it.");
    throw error;
  }
  res.status(201).json({ ok: true });
});

export default router;
