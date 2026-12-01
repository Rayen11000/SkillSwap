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
