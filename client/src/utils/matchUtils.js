// Pure matching helpers. The list of matches comes from the server (GET /api/matches, server/src/matching.js).
import { getAverageRating, getSkillEntry } from "./userUtils.js";

// Ids of the skills `teacher` teaches that `learner` wants to learn.
function getTaughtIds(teacher, learner) {
  return teacher.skillsToTeach.map((entry) => entry.skillId).filter((id) => getSkillEntry(learner.skillsToLearn, id));
}

// How well two users complement each other.
// theyTeachMe: ids of skills `other` teaches that `me` wants to learn.
// iTeachThem:  ids of skills `me` teaches that `other` wants to learn.
// A match must work in both directions; otherwise score is 0.
export function calculateMatchScore(me, other) {
  const theyTeachMe = getTaughtIds(other, me);
  const iTeachThem = getTaughtIds(me, other);
  const isMutual = theyTeachMe.length > 0 && iTeachThem.length > 0;
  return {
    theyTeachMe,
    iTeachThem,
    isMutual,
    score: isMutual ? theyTeachMe.length + iTeachThem.length : 0,
  };
}

// Match cards from the API with today's rating (reviews may have changed since they were loaded).
export function withCurrentRatings(cards, reviews) {
  return cards.map((card) => ({ ...card, rating: getAverageRating(reviews, card.user.id) }));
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
