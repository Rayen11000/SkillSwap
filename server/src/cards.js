// Cards for people whose swap works both ways, used by the swipe deck and the matches list.
import Review from "./models/Review.js";
import { getSwapMatch } from "./matching.js";
import { isBoosted } from "./plans.js";

// Returns ratingOf(userId) -> { average, count }
export async function getRatings(userIds) {
  const rows = await Review.aggregate([
    { $match: { revieweeId: { $in: userIds } } },
    { $group: { _id: "$revieweeId", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  return (id) => {
    const row = rows.find((r) => r._id === id);
    return row ? { average: Math.round(row.average * 10) / 10, count: row.count } : { average: null, count: 0 };
  };
}

// Best match first: score, then fit, then rating, then name. With boostFirst, boosted people come before everyone.
// Nothing in a card says whether that person liked you.
export async function buildCards(me, users, { boostFirst = false } = {}) {
  const ratingOf = await getRatings(users.map((user) => user._id));
  const boost = (card) => (boostFirst && isBoosted(card.user) ? 1 : 0);
  return users
    .flatMap((user) => {
      const match = getSwapMatch(me, user);
      return match ? [{ user, ...match, rating: ratingOf(user._id) }] : [];
    })
    .sort(
      (a, b) =>
        boost(b) - boost(a) ||
        b.score - a.score ||
        b.fit - a.fit ||
        (b.rating.average || 0) - (a.rating.average || 0) ||
        a.user.name.localeCompare(b.user.name)
    );
}

// Database filter for users who could match `me` (the exact rules are checked by getSwapMatch).
export const mayMatch = (me) => ({
  "skillsToLearn.skillId": { $in: me.skillsToTeach.map((entry) => entry.skillId) },
  "skillsToTeach.skillId": { $in: me.skillsToLearn.map((entry) => entry.skillId) },
});
