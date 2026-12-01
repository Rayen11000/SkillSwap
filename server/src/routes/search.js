import { Router } from "express";
import Skill from "../models/Skill.js";
import User from "../models/User.js";
import { HttpError, badRequest } from "../errors.js";
import { checkMatchFilters, checkSearch } from "../validation.js";
import { getRatings } from "../cards.js";
import { getSwapMatch } from "../matching.js";
import { getHiddenUserIds } from "../visibility.js";
import { premiumRequired } from "../auth.js";

const router = Router();
const LIMIT = 50;

// GET /api/search?q=&language=&level=&location= -> people who teach a skill whose name contains q (any case):
// { items: [{ user, skillIds, theyTeachMe, iTeachThem, rating }], more }
// The skill lists are empty when a swap wouldn't work both ways. The filters are Premium.
router.get("/", async (req, res) => {
  const { q, language = "", level = "", location = "" } = req.query;
  const problem = checkSearch(q) || checkMatchFilters({ language, level, location });
  if (problem) throw badRequest(problem);
  const place = location.trim().toLowerCase();
  if ((language || level || place) && !req.isPremium) throw premiumRequired("Filters by language, level and location are part of Premium.");

  const me = await User.findById(req.userId);
  if (!me) throw new HttpError(404, "User not found.");
  const text = q.trim().toLowerCase();
  const found = (await Skill.find()).filter((skill) => skill.name.toLowerCase().includes(text)).map((skill) => skill._id);
  const hidden = await getHiddenUserIds(me._id);
  const users = await User.find({ _id: { $nin: [me._id, ...hidden] }, "skillsToTeach.skillId": { $in: found } });
  const ratingOf = await getRatings(users.map((user) => user._id));

  const items = users.flatMap((user) => {
    const taught = user.skillsToTeach.filter(
      (e) => found.includes(e.skillId) && (!language || e.language === language) && (!level || e.level === level)
    );
    if (taught.length === 0 || !user.location.toLowerCase().includes(place)) return [];
    const { theyTeachMe = [], iTeachThem = [], score = 0 } = getSwapMatch(me, user) || {};
    return [{ user, skillIds: taught.map((e) => e.skillId), theyTeachMe, iTeachThem, score, rating: ratingOf(user._id) }];
  });
  items.sort(
    (a, b) => b.score - a.score || (b.rating.average || 0) - (a.rating.average || 0) || a.user.name.localeCompare(b.user.name)
  );
  res.json({ items: items.slice(0, LIMIT).map(({ score, ...item }) => item), more: items.length > LIMIT });
});

export default router;
