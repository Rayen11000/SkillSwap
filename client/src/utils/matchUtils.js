// Pure matching logic. No React, no data imports — ready to move to the backend
// (e.g. GET /api/users/:id/matches).
import { getAverageRating, getSkillEntry } from "./userUtils.js";

const LEVEL_ORDER = ["beginner", "intermediate", "advanced"];

// How well one taught skill suits its learner: +1 for the same session language, +1 when the
// teacher's level is at least the learner's. Only used for ranking, never to exclude anyone.
function getFit(teacher, learner, skillId) {
  const taught = getSkillEntry(teacher.skillsToTeach, skillId);
  const wanted = getSkillEntry(learner.skillsToLearn, skillId);
  const sameLanguage = taught.language === wanted.language ? 1 : 0;
  const levelWorks = LEVEL_ORDER.indexOf(taught.level) >= LEVEL_ORDER.indexOf(wanted.level) ? 1 : 0;
  return sameLanguage + levelWorks;
}

// Ids of the skills `teacher` teaches that `learner` wants to learn.
function getTaughtIds(teacher, learner) {
  return teacher.skillsToTeach.map((entry) => entry.skillId).filter((id) => getSkillEntry(learner.skillsToLearn, id));
}

// How well two users complement each other.
// theyTeachMe: ids of skills `other` teaches that `me` wants to learn.
// iTeachThem:  ids of skills `me` teaches that `other` wants to learn.
// A match must work in both directions; otherwise score and fit are 0.
export function calculateMatchScore(me, other) {
  const theyTeachMe = getTaughtIds(other, me);
  const iTeachThem = getTaughtIds(me, other);
  const isMutual = theyTeachMe.length > 0 && iTeachThem.length > 0;
  return {
    theyTeachMe,
    iTeachThem,
    isMutual,
    score: isMutual ? theyTeachMe.length + iTeachThem.length : 0,
    fit: isMutual
      ? theyTeachMe.reduce((sum, id) => sum + getFit(other, me, id), 0) +
        iTeachThem.reduce((sum, id) => sum + getFit(me, other, id), 0)
      : 0,
  };
}

// All mutual matches for `meId`, best first: score, then fit (language and level), then rating, then name.
// Returns [{ user, theyTeachMe, iTeachThem, score, fit, rating }]
export function getMatchesForUser(users, reviews, meId) {
  const me = users.find((user) => user.id === meId);
  if (!me) return [];
  return users
    .filter((user) => user.id !== meId)
    .map((user) => ({ user, ...calculateMatchScore(me, user), rating: getAverageRating(reviews, user.id) }))
    .filter((match) => match.isMutual)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.fit - a.fit ||
        (b.rating.average || 0) - (a.rating.average || 0) ||
        a.user.name.localeCompare(b.user.name)
    );
}

// Keeps matches where at least one overlapping skill is in `category`. "all" keeps everything.
export function filterMatchesByCategory(matches, skills, category) {
  if (category === "all") return matches;
  const inCategory = new Set(skills.filter((skill) => skill.category === category).map((skill) => skill.id));
  return matches.filter((match) =>
    [...match.theyTeachMe, ...match.iTeachThem].some((id) => inCategory.has(id))
  );
}

// Practice partners from the API joined with their user and rating, in the server's order.
// Returns [{ user, rating, skills: [{ skillId, language, myLevel, theirLevel }] }]
export function joinPracticePartners(practicePartners, users, reviews) {
  return practicePartners.flatMap((partner) => {
    const user = users.find((u) => u.id === partner.userId);
    return user ? [{ user, rating: getAverageRating(reviews, user.id), skills: partner.skills }] : [];
  });
}

// Keeps partners with at least one shared skill in `category`. "all" keeps everyone.
export function filterPracticeByCategory(partners, skills, category) {
  if (category === "all") return partners;
  const inCategory = new Set(skills.filter((skill) => skill.category === category).map((skill) => skill.id));
  return partners.filter((partner) => partner.skills.some((s) => inCategory.has(s.skillId)));
}
