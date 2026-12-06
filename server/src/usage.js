// Daily limits of the free plan. The counter is changed in one database step,
// so parallel requests can't get past the limit.
import DailyUsage from "./models/DailyUsage.js";
import { HttpError } from "./errors.js";
import { DAY, FREE_LIMITS } from "./plans.js";

const today = () => new Date().toISOString().slice(0, 10); // UTC
const usageId = (userId, kind) => `${userId}:${today()}:${kind}`;

// When the limits start again: the next midnight, UTC.
export const getResetTime = () => new Date(Date.parse(`${today()}T00:00:00Z`) + DAY);

export async function getUsed(userId, kind) {
  const row = await DailyUsage.findById(usageId(userId, kind));
  return row ? row.count : 0;
}

const MESSAGES = {
  swipes: `You've used your ${FREE_LIMITS.swipes} swipes for today. Premium has no limit.`,
  requests: `You've sent your ${FREE_LIMITS.requests} swap requests for today. Premium has no limit.`,
  undos: "You've used your free undo for today. It comes back at midnight UTC, and Premium has no limit.",
};

// Counts one use and returns a function that takes it back (if the action then fails). Throws 429 at the limit.
export async function consume(userId, kind) {
  const _id = usageId(userId, kind);
  const limit = FREE_LIMITS[kind];
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      await DailyUsage.updateOne(
        { _id, count: { $lt: limit } },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(getResetTime().getTime() + DAY) } },
        { upsert: true }
      );
      return () => DailyUsage.updateOne({ _id, count: { $gt: 0 } }, { $inc: { count: -1 } });
    } catch (error) {
      // The row exists but wasn't updated: either the limit is reached, or two first uses raced.
      if (error.code !== 11000) throw error;
      const row = await DailyUsage.findById(_id);
      if (row && row.count >= limit) throw new HttpError(429, MESSAGES[kind], "limit_reached");
    }
  }
  throw new HttpError(503, "Busy right now. Try again.");
}
