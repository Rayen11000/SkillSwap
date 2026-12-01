import { Router } from "express";
import User from "../models/User.js";
import Skill from "../models/Skill.js";
import { HttpError, badRequest } from "../errors.js";
import { checkProfile } from "../validation.js";

const router = Router();

// GET /api/users -> every user (public profiles)
router.get("/", async (req, res) => {
  res.json(await User.find());
});

// PUT /api/users/:id -> update your own profile
router.put("/:id", async (req, res) => {
  if (req.params.id !== req.userId) throw new HttpError(403, "You can only edit your own profile.");
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found.");

  const skillIds = new Set((await Skill.find({}, { _id: 1 })).map((s) => s._id));
  const { name, bio = "", photo = "", location = "", skillsToTeach, skillsToLearn } = req.body;
  const problem = checkProfile({ name, bio, photo, location, skillsToTeach, skillsToLearn }, skillIds);
  if (problem) throw badRequest(problem);

  user.set({ name: name.trim(), bio, photo: photo.trim(), location: location.trim(), skillsToTeach, skillsToLearn });
  await user.save();
  res.json(user);
});

export default router;
