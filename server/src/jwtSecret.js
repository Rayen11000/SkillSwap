// The secret that signs login tokens (JWT). Whoever knows it could make a token for any account,
// so it lives only in server/.env and is never printed or logged.
import { randomBytes } from "node:crypto";

const MIN_LENGTH = 32;
let devSecret = null;

// Returns null when JWT_SECRET is fine, otherwise what is wrong with it.
function problem() {
  const secret = process.env.JWT_SECRET;
  if (!secret) return "JWT_SECRET is missing in server/.env";
  if (secret.length < MIN_LENGTH) return `JWT_SECRET is too short (at least ${MIN_LENGTH} characters)`;
  return null;
}

// Called once at server start. Production refuses to run without a strong secret; development warns
// and uses a random secret for this run only (everyone is logged out when the server restarts).
export function checkJwtSecret() {
  const issue = problem();
  if (!issue) return;
  if (process.env.NODE_ENV === "production") {
    console.error(`\n✖ ${issue}. The server won't start in production without it.`);
    console.error(`  Generate one with: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"\n`);
    process.exit(1);
  }
  console.warn(`  ⚠ ${issue}. Using a temporary secret: logins end each time the server restarts.`);
  console.warn(`    Generate one with: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`);
}

export function getJwtSecret() {
  if (!problem()) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET is not set");
  devSecret ??= randomBytes(48).toString("base64url");
  return devSecret;
}
