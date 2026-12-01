// Passwords, login cookies and the requireAuth middleware. Uses only Node's built-in crypto.
import { scrypt, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import AuthSession from "./models/AuthSession.js";
import User from "./models/User.js";
import { HttpError } from "./errors.js";
import { isPremium } from "./plans.js";
import { disconnectSession } from "./realtime.js";
import { canSendLinks } from "./mail.js";

const scryptAsync = promisify(scrypt);
const COOKIE_NAME = "skillswap_session";
const SESSION_DAYS = 30;

// scrypt cost, at the OWASP-recommended strength: N = CPU/memory cost, r = block size, p = passes (32 MB of memory).
// To strengthen it later, change these numbers: older hashes are upgraded at each user's next login.
const COST = { N: 32768, r: 8, p: 3 };
// Accounts from before the cost was stored in the hash ("salt:hash") used Node's defaults.
const LEGACY_COST = { N: 16384, r: 8, p: 1 };
const KEY_LENGTH = 64;

const derive = (password, salt, length, { N, r, p }) => scryptAsync(password, salt, length, { N, r, p, maxmem: 256 * N * r });

// "scrypt:N:r:p:salt:hash". scrypt is slow on purpose, which makes guessing passwords from a leaked database expensive.
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password, salt, KEY_LENGTH, COST);
  return `scrypt:${COST.N}:${COST.r}:${COST.p}:${salt}:${hash.toString("hex")}`;
}

function parseHash(stored) {
  const parts = (stored || "").split(":");
  if (parts.length === 2) return { cost: LEGACY_COST, salt: parts[0], hashHex: parts[1] };
  if (parts.length === 6 && parts[0] === "scrypt") {
    return { cost: { N: Number(parts[1]), r: Number(parts[2]), p: Number(parts[3]) }, salt: parts[4], hashHex: parts[5] };
  }
  return null;
}

export async function verifyPassword(password, stored) {
  const parsed = parseHash(stored);
  if (!parsed || !parsed.salt || !parsed.hashHex) {
    // Unknown account: spend the same time anyway, so response times don't reveal which emails exist.
    await derive(password, "no-such-account", KEY_LENGTH, COST);
    return false;
  }
  const expected = Buffer.from(parsed.hashHex, "hex");
  if (expected.length !== KEY_LENGTH) return false;
  const actual = await derive(password, parsed.salt, KEY_LENGTH, parsed.cost);
  return timingSafeEqual(expected, actual);
}

// True when the hash was made with a different cost than today's.
export function needsRehash(stored) {
  const parsed = parseHash(stored);
  return !parsed || parsed.cost.N !== COST.N || parsed.cost.r !== COST.r || parsed.cost.p !== COST.p;
}

// Random secrets given to users (login cookies; later password-reset and email-verification links).
// Only hashToken(token) may be stored in the database, so a leak doesn't give away working tokens.
export const createToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token) => createHash("sha256").update(token).digest("hex");

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key !== name) continue;
    try {
      return decodeURIComponent(value.join("="));
    } catch {
      return null; // not a cookie this server made
    }
  }
  return null;
}

function cookieAttributes(maxAgeSeconds) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

// Creates a login session and sets the cookie. The browser can't read the cookie from JavaScript (HttpOnly).
export async function startSession(res, userId) {
  const token = createToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await AuthSession.create({ _id: hashToken(token), userId, expiresAt });
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=${token}; ${cookieAttributes(SESSION_DAYS * 24 * 60 * 60)}`);
}

export async function endSession(req, res) {
  const token = readCookie(req, COOKIE_NAME);
  if (token) {
    await AuthSession.deleteOne({ _id: hashToken(token) });
    disconnectSession(hashToken(token));
  }
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; ${cookieAttributes(0)}`);
}

// Returns { user, session } of the login cookie, or null. A banned account counts as logged out.
// Works for API requests and for Socket.io connections.
export async function getLogin(req) {
  const token = readCookie(req, COOKIE_NAME);
  if (!token) return null;
  const session = await AuthSession.findById(hashToken(token));
  if (!session || session.expiresAt < new Date()) return null;
  const user = await User.findById(session.userId);
  return user && !user.banned ? { user, session } : null;
}

export async function getSessionUser(req) {
  const login = await getLogin(req);
  return login ? login.user : null;
}

// Middleware for every data route: sets req.userId, req.userRole, req.isPremium and req.isVerified or answers 401.
export async function requireAuth(req, res, next) {
  const user = await getSessionUser(req);
  if (!user) throw new HttpError(401, "Please log in to continue.");
  req.userId = user._id;
  req.userRole = user.role;
  req.isPremium = isPremium(user);
  req.isVerified = isVerified(user);
  next();
}

// Middleware for every admin route (after requireAuth).
export function requireAdmin(req, res, next) {
  if (req.userRole !== "admin") throw new HttpError(403, "Only admins can do this.");
  next();
}

// Where no links can be sent nobody could confirm, so it isn't asked for.
export const isVerified = (user) => user.emailVerified !== false || !canSendLinks();

// Middleware: for actions that reach other people (after requireAuth).
export function requireVerified(req, res, next) {
  if (!req.isVerified) throw new HttpError(403, "Confirm your email first. Look for our message, or send it again from the top of the page.", "email_unverified");
  next();
}

export const premiumRequired = (message) => new HttpError(403, message, "premium_required");

// Middleware for every Premium route (after requireAuth).
export function requirePremium(req, res, next) {
  if (!req.isPremium) throw premiumRequired("This is part of Premium.");
  next();
}

// Simple in-memory brake on password guessing: 10 failed attempts per IP + email per 15 minutes.
const failedAttempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;

export function checkLoginAllowed(key) {
  const entry = failedAttempts.get(key);
  if (entry && entry.count >= 10 && Date.now() - entry.first < WINDOW_MS) {
    throw new HttpError(429, "Too many attempts. Wait a few minutes and try again.");
  }
}

export function recordLoginFailure(key) {
  const entry = failedAttempts.get(key);
  if (!entry || Date.now() - entry.first >= WINDOW_MS) failedAttempts.set(key, { count: 1, first: Date.now() });
  else entry.count += 1;
}

export function clearLoginFailures(key) {
  failedAttempts.delete(key);
}
