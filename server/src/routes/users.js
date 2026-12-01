import { Router } from "express";
import User from "../models/User.js";
import Skill from "../models/Skill.js";
import { HttpError, badRequest } from "../errors.js";
import { checkProfile } from "../validation.js";
import { receivePhoto, processAvatar } from "../upload.js";
import { getHiddenUserIds } from "../visibility.js";
import { getBadges } from "../badges.js";
import { saveAvatar, deleteAvatar } from "../storage.js";

const router = Router();

// Keeps only the known fields of each skill.
const cleanSkills = (list) => list.map(({ skillId, language, level }) => ({ skillId, language, level }));

// GET /api/users -> every user this one can see (public profiles)
router.get("/", async (req, res) => {
  const hidden = await getHiddenUserIds(req.userId);
  res.json(await User.find({ _id: { $nin: [...hidden] } }));
});

// GET /api/users/badges -> { userId: ["first-swap", ...] } for everyone this user can see
router.get("/badges", async (req, res) => {
  const hidden = await getHiddenUserIds(req.userId);
  res.json(await getBadges(await User.find({ _id: { $nin: [...hidden] } })));
});

// PUT /api/users/:id -> update your own profile
router.put("/:id", async (req, res) => {
  if (req.params.id !== req.userId) throw new HttpError(403, "You can only edit your own profile.");
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found.");

  const skillIds = new Set((await Skill.find({}, { _id: 1 })).map((s) => s._id));
  const { name, bio = "", photo = "", location = "", skillsToTeach, skillsToLearn } = req.body;
  const problem = checkProfile({ name, bio, photo, location, skillsToTeach, skillsToLearn }, skillIds, user.photo);
  if (problem) throw badRequest(problem);

  const oldPhoto = user.photo;
  user.set({
    name: name.trim(),
    bio,
    photo: photo.trim(),
    location: location.trim(),
    skillsToTeach: cleanSkills(skillsToTeach),
    skillsToLearn: cleanSkills(skillsToLearn),
  });
  await user.save();
  // Photo removed or replaced by a link: the uploaded file is no longer used.
  if (user.photo !== oldPhoto) await deleteAvatar(user._id, oldPhoto);
  res.json(user);
});

// Checked before the upload is read, so nobody can make the server process a photo for someone else.
function requireOwnProfile(req, res, next) {
  if (req.params.id !== req.userId) throw new HttpError(403, "You can only change your own photo.");
  next();
}

// POST /api/users/:id/photo (multipart, field "photo") -> replace your own photo with an uploaded one
router.post("/:id/photo", requireOwnProfile, receivePhoto, async (req, res) => {
  const image = await processAvatar(req.file.buffer);
  const photo = await saveAvatar(req.userId, image);
  let previous = null;
  try {
    // Returns the user as it was just before this change, so the right old file is deleted
    // even if two uploads arrive at the same time.
    previous = await User.findOneAndUpdate({ _id: req.userId }, { photo }, { returnDocument: "before" });
    if (!previous) throw new HttpError(404, "User not found.");
  } catch (error) {
    await deleteAvatar(req.userId, photo);
    throw error;
  }
  await deleteAvatar(req.userId, previous.photo);
  res.json(await User.findById(req.userId));
});

export default router;
