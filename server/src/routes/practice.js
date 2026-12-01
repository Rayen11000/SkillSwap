import { Router } from "express";
import User from "../models/User.js";
import { HttpError } from "../errors.js";
import { requirePremium } from "../auth.js";
import { getPracticeSkills } from "../matching.js";
import { getHiddenUserIds } from "../visibility.js";

const router = Router();

// Premium. GET /api/practice -> [{ userId, skills: [{ skillId, language, myLevel, theirLevel }] }]
// People learning the same skill in the same language as the current user, best fit first:
// most shared skills, then most skills at exactly the same level, then name.
router.get("/", requirePremium, async (req, res) => {
  const me = await User.findById(req.userId);
  if (!me) throw new HttpError(404, "User not found.");
  if (me.skillsToLearn.length === 0) return res.json([]);

  const hidden = await getHiddenUserIds(req.userId);
  const others = await User.find({
    _id: { $nin: [me._id, ...hidden] },
    "skillsToLearn.skillId": { $in: me.skillsToLearn.map((entry) => entry.skillId) },
  });
  const sameLevel = (partner) => partner.skills.filter((s) => s.myLevel === s.theirLevel).length;
  const partners = others
    .map((user) => ({ userId: user._id, name: user.name, skills: getPracticeSkills(me, user) }))
    .filter((partner) => partner.skills.length > 0)
    .sort((a, b) => b.skills.length - a.skills.length || sameLevel(b) - sameLevel(a) || a.name.localeCompare(b.name));
  res.json(partners.map(({ userId, skills }) => ({ userId, skills })));
});

export default router;
