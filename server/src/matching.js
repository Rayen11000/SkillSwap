// Who can practise together. Pure functions, no database access.
import { LEVELS } from "./constants.js";

// Same level or one step apart (beginner and advanced are too far).
export function levelsAreClose(a, b) {
  return Math.abs(LEVELS.indexOf(a) - LEVELS.indexOf(b)) <= 1;
}

// Skills both users are learning, in the same session language (required) and at close levels.
// Returns [{ skillId, language, myLevel, theirLevel }]
export function getPracticeSkills(me, other) {
  return me.skillsToLearn.flatMap((mine) => {
    const theirs = other.skillsToLearn.find((entry) => entry.skillId === mine.skillId);
    if (!theirs || theirs.language !== mine.language || !levelsAreClose(mine.level, theirs.level)) return [];
    return [{ skillId: mine.skillId, language: mine.language, myLevel: mine.level, theirLevel: theirs.level }];
  });
}

// How well one taught skill suits its learner: +1 for the same session language, +1 when the
// teacher's level is at least the learner's. Only used for ranking.
function getFit(teacher, learner, skillId) {
  const taught = teacher.skillsToTeach.find((entry) => entry.skillId === skillId);
  const wanted = learner.skillsToLearn.find((entry) => entry.skillId === skillId);
  return (taught.language === wanted.language ? 1 : 0) + (LEVELS.indexOf(taught.level) >= LEVELS.indexOf(wanted.level) ? 1 : 0);
}

const getTaughtIds = (teacher, learner) =>
  teacher.skillsToTeach.map((entry) => entry.skillId).filter((id) => learner.skillsToLearn.some((entry) => entry.skillId === id));

// The two-way swap match between two users (same rules as calculateMatchScore in client/src/utils/matchUtils.js),
// or null when the swap doesn't work both ways. The arrays hold skill ids.
export function getSwapMatch(me, other) {
  const theyTeachMe = getTaughtIds(other, me);
  const iTeachThem = getTaughtIds(me, other);
  if (theyTeachMe.length === 0 || iTeachThem.length === 0) return null;
  const fit =
    theyTeachMe.reduce((sum, id) => sum + getFit(other, me, id), 0) +
    iTeachThem.reduce((sum, id) => sum + getFit(me, other, id), 0);
  return { theyTeachMe, iTeachThem, score: theyTeachMe.length + iTeachThem.length, fit };
}
