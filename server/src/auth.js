// Passwords, login cookies (JWT) and the requireAuth middleware. Passwords use Node's built-in crypto.
import { scrypt, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";
import AuthSession from "./models/AuthSession.js";
import User from "./models/User.js";
import { HttpError } from "./errors.js";
import { isPremium } from "./plans.js";
import { disconnectSession } from "./realtime.js";
import { canSendLinks } from "./mail.js";
import { getJwtSecret } from "./jwtSecret.js";

const scryptAsync = promisify(scrypt);
const COOKIE_NAME = "skillswap_session";
const SESSION_DAYS = 30;
const JWT_ALGORITHM = "HS256";

// scrypt cost, this is just a recommendation: N = CPU/memory cost, r = block size, p = passes (32 MB of memory).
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
  //we use scrypt because slow and memory hungry
}

function parseHash(stored) { //reads a stored hash and understand both the old and new formats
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
  const expected = Buffer.from(parsed.hashHex, "hex"); //saved hash turned into bytes for comparaison
  if (expected.length !== KEY_LENGTH) return false; //saved hash must be 64 bytes
  const actual = await derive(password, parsed.salt, KEY_LENGTH, parsed.cost); //hashes password user just typed
  return timingSafeEqual(expected, actual); //comparaison
}

// True when the hash was made with a different cost than today's (we use the nweset version)
export function needsRehash(stored) {
  const parsed = parseHash(stored);
  return !parsed || parsed.cost.N !== COST.N || parsed.cost.r !== COST.r || parsed.cost.p !== COST.p;
}

// Random secrets: login session ids and the tokens in password-reset and email-verification links.
// Link tokens: only hashToken(token) is stored, so a leak doesn't give away working links. Session ids are
// stored as they are: they log nobody in without a JWT signed with JWT_SECRET.
export const createToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token) => createHash("sha256").update(token).digest("hex");

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) { //Splits the text at each ; and goes through the cookies one by one.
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
// The cookie holds a JWT { userId, role, sid } signed with JWT_SECRET; sid is the AuthSession row, which
// logout, ban and password reset delete, so a signed token still stops working the moment its row is gone.
export async function startSession(res, user) {
  const sid = createToken(); // random 32 bytes: the session id
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await AuthSession.create({ _id: sid, userId: user._id, expiresAt }); //this line saves a new login session in the database.
  const token = jwt.sign({ userId: user._id, role: user.role, sid }, getJwtSecret(), {
    expiresIn: `${SESSION_DAYS}d`,
    algorithm: JWT_ALGORITHM,
  });
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=${token}; ${cookieAttributes(SESSION_DAYS * 24 * 60 * 60)}`);
}

// Reads and checks the signature of the login cookie. Returns the token's content or throws jwt's error.
function readToken(req, options = {}) {
  const token = readCookie(req, COOKIE_NAME);
  if (!token) return null;
  // Only HS256: a token can't choose another algorithm (or "none") to skip the signature check.
  return jwt.verify(token, getJwtSecret(), { algorithms: [JWT_ALGORITHM], ...options });
}

export async function endSession(req, res) {
  let payload = null;
  try {
    payload = readToken(req, { ignoreExpiration: true }); // an expired login can still log out
  } catch {
    // not a token this server signed: nothing to delete
  }
  if (payload && typeof payload.sid === "string") {
    await AuthSession.deleteOne({ _id: payload.sid }); //removes from database
    disconnectSession(payload.sid); //Closes any open real-time connection (Socket.io, for chat or live updates) that uses this session.
  }
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; ${cookieAttributes(0)}`); //0:makes the cookie expire
}

// Why a request isn't logged in: the 401 message requireAuth sends.
const LOGIN_PROBLEMS = {
  missing: "Please log in to continue.",
  expired: "Your login has expired. Please log in again.",
  invalid: "Your login isn't valid. Please log in again.",
  ended: "Your session has ended. Please log in again.",
};

// Returns { login: { user, session } } or { problem } (a key of LOGIN_PROBLEMS).
// 1. jwt.verify checks the signature and the expiry date. 2. The AuthSession row must still exist,
// for this user. 3. The user must exist and not be banned (a banned account counts as logged out).
async function checkLogin(req) {
  let payload;
  try {
    payload = readToken(req);
  } catch (error) {
    return { problem: error.name === "TokenExpiredError" ? "expired" : "invalid" };
  }
  if (!payload) return { problem: "missing" };
  const { sid, userId } = payload;
  if (typeof sid !== "string" || typeof userId !== "string") return { problem: "invalid" };
  const session = await AuthSession.findById(sid); //looks for the session row in the database
  if (!session || session.userId !== userId || session.expiresAt < new Date()) return { problem: "ended" };
  const user = await User.findById(userId); //looks for user who owns the session
  if (!user || user.banned) return { problem: "ended" };
  return { login: { user, session } };
}

// Returns { user, session } of the login cookie, or null.
// Works for API requests and for Socket.io connections.
export async function getLogin(req) {
  return (await checkLogin(req)).login || null;
}

export async function getSessionUser(req) {
  const login = await getLogin(req);
  return login ? login.user : null;
} //just gets the user

// Middleware for every data route: sets req.userId, req.userRole, req.isPremium and req.isVerified or answers 401.
// Role, plan and email status come from the database, not from the token, so changes apply at once.
export async function requireAuth(req, res, next) {
  const { login, problem } = await checkLogin(req); //checks if the user has an active session
  if (!login) throw new HttpError(401, LOGIN_PROBLEMS[problem]);
  const { user } = login;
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
export const isVerified = (user) => user.emailVerified !== false || !canSendLinks(); //email not verified so we cant send links

// Middleware: for actions that reach other people (after requireAuth).
export function requireVerified(req, res, next) {
  if (!req.isVerified) throw new HttpError(403, "Confirm your email first. Look for our message, or send it again from the top of the page.", "email_unverified");
  next();
}

export const premiumRequired = (message) => new HttpError(403, message, "premium_required"); //helper function error

// Middleware for every Premium route (after requireAuth).
export function requirePremium(req, res, next) {
  if (!req.isPremium) throw premiumRequired("This is part of Premium.");
  next();
}

// Simple in-memory brake on password guessing: 10 failed attempts per IP + email per 15 minutes.
const failedAttempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;

export function checkLoginAllowed(key) {
  const entry = failedAttempts.get(key); //looks up failure record for this IP and email
  if (entry && entry.count >= 10 && Date.now() - entry.first < WINDOW_MS) { //more than 10 failures and first failure less than 15min ago
    throw new HttpError(429, "Too many attempts. Wait a few minutes and try again.");
  }
}

export function recordLoginFailure(key) { //reports failed attempt and updates it with the map
  const entry = failedAttempts.get(key);
  if (!entry || Date.now() - entry.first >= WINDOW_MS) failedAttempts.set(key, { count: 1, first: Date.now() });
  else entry.count += 1;
}

export function clearLoginFailures(key) { //run after successfull login
  failedAttempts.delete(key);
}