// Pure matching logic. No React, no data imports — ready to move to the backend
// (e.g. GET /api/users/:id/matches).
import { getAverageRating } from "./userUtils.js";

// How well two users complement each other.
// theyTeachMe: skills `other` teaches that `me` wants to learn.
// iTeachThem:  skills `me` teaches that `other` wants to learn.
// A match must work in both directions; otherwise score is 0.
export function calculateMatchScore(me, other) {
  const theyTeachMe = other.skillsToTeach.filter((id) => me.skillsToLearn.includes(id));
  const iTeachThem = me.skillsToTeach.filter((id) => other.skillsToLearn.includes(id));
  const isMutual = theyTeachMe.length > 0 && iTeachThem.length > 0;
  return {
    theyTeachMe,
    iTeachThem,
    isMutual,
    score: isMutual ? theyTeachMe.length + iTeachThem.length : 0,
  };
}

// All mutual matches for `meId`, best first: score, then rating, then name.
// Returns [{ user, theyTeachMe, iTeachThem, score, rating }]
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
