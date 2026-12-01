import { Router } from "express";
import User from "../models/User.js";
import { HttpError, badRequest } from "../errors.js";
import { checkSignup } from "../validation.js";
import {
  hashPassword,
  verifyPassword,
  needsRehash,
  startSession,
  endSession,
  getSessionUser,
  checkLoginAllowed,
  recordLoginFailure,
  clearLoginFailures,
} from "../auth.js";

const router = Router();

const SUSPENDED = "This account has been suspended.";

// The logged-in user's own account: the public profile plus their email and role.
const accountJson = (user) => ({ ...user.toJSON(), email: user.email, role: user.role });

// Quick access is a development shortcut: it only exists when QUICK_LOGIN_USER_ID is set in .env.
async function getQuickLoginUser() {
  const id = process.env.QUICK_LOGIN_USER_ID;
  if (!id || process.env.NODE_ENV === "production") return null;
  return User.findById(id);
}

// The admin version also needs the request to come from this computer, because the server
// can be reached by everyone on the same network.
const isThisComputer = (req) => /^(::1|(::ffff:)?127\.\d+\.\d+\.\d+)$/.test(req.ip || "");

async function getQuickAdmin(req) {
  const id = process.env.QUICK_LOGIN_ADMIN_ID;
  if (!id || process.env.NODE_ENV === "production" || !isThisComputer(req)) return null;
  return User.findOne({ _id: id, role: "admin" });
}

// GET /api/auth/me -> { user } for the logged-in account, or 401
router.get("/me", async (req, res) => {
  const user = await getSessionUser(req);
  if (!user) throw new HttpError(401, "Not logged in.");
  res.json({ user: accountJson(user) });
});

// GET /api/auth/options -> { quickLogin, quickAdmin } (each { name, photo } | null) for the login screen
router.get("/options", async (req, res) => {
  const [user, admin] = await Promise.all([getQuickLoginUser(), getQuickAdmin(req)]);
  const card = (account) => (account && !account.banned ? { name: account.name, photo: account.photo } : null);
  res.json({ quickLogin: card(user), quickAdmin: card(admin) });
});

// POST /api/auth/signup { name, email, password } -> creates the account and logs in
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  const problem = checkSignup({ name, email, password });
  if (problem) throw badRequest(problem);

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    throw new HttpError(409, "An account with this email already exists. Log in instead.");
  }
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
    joinedAt: new Date().toISOString().slice(0, 10),
  });
  await startSession(res, user._id);
  res.status(201).json({ user: accountJson(user) });
});

// POST /api/auth/login { email, password }
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    throw badRequest("Enter your email and password.");
  }
  const normalizedEmail = email.trim().toLowerCase();
  const attemptKey = `${req.ip}|${normalizedEmail}`;
  checkLoginAllowed(attemptKey);

  const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
  // Same message whether the email or the password is wrong, so nobody can probe which emails exist.
  const passwordOk = await verifyPassword(password, user ? user.passwordHash : null);
  if (!user || !passwordOk) {
    recordLoginFailure(attemptKey);
    throw new HttpError(401, "Email or password is incorrect.");
  }
  clearLoginFailures(attemptKey);
  if (user.banned) throw new HttpError(403, SUSPENDED);
  if (needsRehash(user.passwordHash)) {
    // Matching the old hash means a password changed meanwhile is never overwritten.
    const upgraded = await hashPassword(password);
    await User.updateOne({ _id: user._id, passwordHash: user.passwordHash }, { passwordHash: upgraded });
  }
  await startSession(res, user._id);
  res.json({ user: accountJson(user) });
});

// POST /api/auth/quick { as: "admin" (optional) } -> logs in as QUICK_LOGIN_USER_ID / QUICK_LOGIN_ADMIN_ID (development only)
router.post("/quick", async (req, res) => {
  const user = req.body.as === "admin" ? await getQuickAdmin(req) : await getQuickLoginUser();
  if (!user) throw new HttpError(404, "Quick access isn't available.");
  if (user.banned) throw new HttpError(403, SUSPENDED);
  await startSession(res, user._id);
  res.json({ user: accountJson(user) });
});

// POST /api/auth/logout
router.post("/logout", async (req, res) => {
  await endSession(req, res);
  res.json({ ok: true });
});

export default router;
