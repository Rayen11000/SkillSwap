// Passwords, login cookies and the requireAuth middleware. Uses only Node's built-in crypto.
import { scrypt, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import AuthSession from "./models/AuthSession.js";
import { HttpError } from "./errors.js";

const scryptAsync = promisify(scrypt);
const COOKIE_NAME = "skillswap_session";
const SESSION_DAYS = 30;

// "salt:hash" in hex. scrypt is slow on purpose, which makes guessing passwords expensive.
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
  const [salt, hashHex] = (stored || "").split(":");
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, salt, expected.length);
  return timingSafeEqual(expected, actual);
}

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return null;
}

function cookieAttributes(maxAgeSeconds) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

// Creates a login session and sets the cookie. The browser can't read the cookie from JavaScript (HttpOnly).
export async function startSession(res, userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await AuthSession.create({ _id: hashToken(token), userId, expiresAt });
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=${token}; ${cookieAttributes(SESSION_DAYS * 24 * 60 * 60)}`);
}

export async function endSession(req, res) {
  const token = readCookie(req, COOKIE_NAME);
  if (token) await AuthSession.deleteOne({ _id: hashToken(token) });
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; ${cookieAttributes(0)}`);
}

// Returns the logged-in user's id, or null.
export async function getSessionUserId(req) {
  const token = readCookie(req, COOKIE_NAME);
  if (!token) return null;
  const session = await AuthSession.findById(hashToken(token));
  if (!session || session.expiresAt < new Date()) return null;
  return session.userId;
}

// Middleware for every data route: sets req.userId or answers 401.
export async function requireAuth(req, res, next) {
  const userId = await getSessionUserId(req);
  if (!userId) throw new HttpError(401, "Please log in to continue.");
  req.userId = userId;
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
