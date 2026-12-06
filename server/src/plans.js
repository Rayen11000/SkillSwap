// What the plans are. No database access, so models can use it too.
export const FREE_LIMITS = { swipes: 20, requests: 3, undos: 1 }; // per day (UTC)
export const PREMIUM_PRICE = { cents: 499, currency: "eur", label: "€4.99" };
export const PREMIUM_DAYS = 30; // demo upgrade and admin grants

const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;
export const BOOST_LENGTH = DAY;
export const BOOST_EVERY = 7 * DAY;

// Premium ends by itself when premiumUntil passes: nothing has to run at that moment.
export function isPremium(user, now = new Date()) {
  return user.plan === "premium" && Boolean(user.premiumUntil) && user.premiumUntil > now;
}

export function isBoosted(user, now = new Date()) {
  return isPremium(user, now) && Boolean(user.boostedUntil) && user.boostedUntil > now;
}
