import { Router } from "express";
import User from "../models/User.js";
import { HttpError, badRequest } from "../errors.js";
import { checkMatchFilters } from "../validation.js";
import { buildCards, mayMatch } from "../cards.js";
import { getHiddenUserIds } from "../visibility.js";
import { premiumRequired } from "../auth.js";

const router = Router();

// GET /api/matches?language=&level=&location= -> cards, best match first
// The filters are Premium. language and level: about a skill they would teach you. location: contains the text.
router.get("/", async (req, res) => {
  const { language = "", level = "", location = "" } = req.query;
  const problem = checkMatchFilters({ language, level, location });
  if (problem) throw badRequest(problem);
  const place = location.trim().toLowerCase();
  if ((language || level || place) && !req.isPremium) throw premiumRequired("Filters by language, level and location are part of Premium.");

  const me = await User.findById(req.userId);
  if (!me) throw new HttpError(404, "User not found.");
  const hidden = await getHiddenUserIds(me._id);
  const users = await User.find({ _id: { $nin: [me._id, ...hidden] }, ...mayMatch(me) });
  const cards = await buildCards(me, users);
  res.json(
    cards.filter(({ user, theyTeachMe }) => {
      const taught = user.skillsToTeach.filter((entry) => theyTeachMe.includes(entry.skillId));
      const skillFits = taught.some((e) => (!language || e.language === language) && (!level || e.level === level));
      return skillFits && user.location.toLowerCase().includes(place);
    })
  );
});

export default router;
