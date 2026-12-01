// Single-use, time-limited links sent by email.
import EmailToken from "./models/EmailToken.js";
import { createToken, hashToken } from "./auth.js";

const HOUR = 60 * 60 * 1000;
const LIFETIME = { verify: 24 * HOUR, reset: HOUR };

// Returns the secret for the link. Only its hash is stored, and older links of the same kind stop working.
export async function createEmailToken(userId, type) {
  const token = createToken();
  await EmailToken.deleteMany({ userId, type });
  await EmailToken.create({ _id: hashToken(token), userId, type, expiresAt: new Date(Date.now() + LIFETIME[type]) });
  return token;
}

// Uses a token up. Returns the user's id, or null when it's wrong, used or expired.
// Deleting and reading are one step, so the same link can't work twice, even at the same moment.
export async function useEmailToken(token, type) {
  if (typeof token !== "string" || !/^[\w-]{20,100}$/.test(token)) return null;
  const row = await EmailToken.findOneAndDelete({ _id: hashToken(token), type, expiresAt: { $gt: new Date() } });
  return row ? row.userId : null;
}
