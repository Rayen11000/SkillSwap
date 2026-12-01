// Automatic badges, always computed from the data (never stored).
import Review from "./models/Review.js";
import Session from "./models/Session.js";
import Skill from "./models/Skill.js";

// Returns { userId: ["first-swap", ...] } for these users; people without badges are left out.
export async function getBadges(users) {
  const ids = users.map((user) => user._id);
  const [sessions, reviews, languageSkills] = await Promise.all([
    Session.aggregate([
      { $match: { status: "completed", participants: { $in: ids } } },
      { $unwind: "$participants" },
      // Older sessions have no type: they are swaps.
      { $group: { _id: "$participants", total: { $sum: 1 }, swaps: { $sum: { $cond: [{ $eq: ["$type", "practice"] }, 0, 1] } } } },
    ]),
    Review.aggregate([
      { $match: { revieweeId: { $in: ids } } },
      { $group: { _id: "$revieweeId", average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]),
    Skill.find({ category: "Languages" }),
  ]);
  const languageNames = new Map(languageSkills.map((skill) => [skill._id, skill.name]));

  const result = {};
  for (const user of users) {
    const { total, swaps } = sessions.find((row) => row._id === user._id) || { total: 0, swaps: 0 };
    const rating = reviews.find((row) => row._id === user._id) || { average: 0, count: 0 };
    // Languages you hold sessions in, plus language skills you teach.
    const languages = new Set([
      ...[...user.skillsToTeach, ...user.skillsToLearn].map((entry) => entry.language),
      ...user.skillsToTeach.map((entry) => languageNames.get(entry.skillId)).filter(Boolean),
    ]);
    const badges = [];
    if (swaps >= 1) badges.push("first-swap");
    if (total >= 10) badges.push("ten-sessions");
    else if (total >= 5) badges.push("five-sessions");
    if (rating.count >= 5 && rating.average >= 4.5) badges.push("top-rated");
    if (languages.size >= 3) badges.push("polyglot");
    if (badges.length > 0) result[user._id] = badges;
  }
  return result;
}
