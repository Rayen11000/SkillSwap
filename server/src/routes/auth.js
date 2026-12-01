import { Router } from "express";
import User from "../models/User.js";
import { HttpError, badRequest } from "../errors.js";
import AuthSession from "../models/AuthSession.js";
import EmailToken from "../models/EmailToken.js";
import { checkPassword, checkSignup } from "../validation.js";
import { createEmailToken, useEmailToken } from "../emailTokens.js";
import { canSendLinks, sendResetEmail, sendVerifyEmail } from "../mail.js";
import { createLimiter } from "../rateLimit.js";
import { dataChanged, disconnectUser } from "../realtime.js";
import {
  hashPassword,
  verifyPassword,
  needsRehash,
  startSession,
  endSession,
  getSessionUser,
  isVerified,
  requireAuth,
  checkLoginAllowed,
  recordLoginFailure,
  clearLoginFailures,
} from "../auth.js";

const router = Router();

const HOUR = 60 * 60 * 1000;
const allowSignup = createLimiter(30, HOUR); // per address (IP): signing up sends an email
const allowVerifyMail = createLimiter(5, HOUR); // per user
const allowForgotFromIp = createLimiter(20, HOUR);
const allowResetMail = createLimiter(3, HOUR); // per email address

// Sends in the background: a slow or failing mail server never holds up (or breaks) the request.
function inBackground(task) {
  task().catch((error) => console.error("Email:", error.code || error.message));
}

const mailVerifyLink = (user) => inBackground(async () => sendVerifyEmail(user, await createEmailToken(user._id, "verify")));

const SUSPENDED = "This account has been suspended.";

// The logged-in user's own account: the public profile plus their email, whether it's confirmed, and role.
const accountJson = (user) => ({ ...user.toJSON(), email: user.email, emailVerified: isVerified(user), role: user.role });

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
  if (!allowSignup(req.ip)) throw new HttpError(429, "Too many new accounts from here. Try again later.");

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    throw new HttpError(409, "An account with this email already exists. Log in instead.");
  }
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
    joinedAt: new Date().toISOString().slice(0, 10),
    emailVerified: !canSendLinks(),
  });
  if (user.emailVerified === false) mailVerifyLink(user);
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

// POST /api/auth/verify { token } -> confirms the email address. Works without being logged in.
router.post("/verify", async (req, res) => {
  const userId = await useEmailToken(req.body.token, "verify");
  if (!userId) throw badRequest("This link doesn't work any more. Log in and send a new one.");
  await User.updateOne({ _id: userId }, { emailVerified: true });
  dataChanged(userId);
  res.json({ ok: true });
});

// POST /api/auth/resend -> sends the confirmation link again
router.post("/resend", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user || isVerified(user)) throw new HttpError(409, "Your email is already confirmed.");
  if (!allowVerifyMail(user._id)) throw new HttpError(429, "We've sent several emails already. Check your inbox and spam folder, or try again in an hour.");
  mailVerifyLink(user);
  res.json({ ok: true });
});

// POST /api/auth/forgot { email } -> sends a reset link. The answer, and how long it takes, are the same
// whether or not the account exists.
router.post("/forgot", async (req, res) => {
  const { email } = req.body;
  if (typeof email !== "string" || !email.trim() || email.length > 200) throw badRequest("Enter your email.");
  if (!canSendLinks()) throw new HttpError(503, "Password reset isn't available on this site.");
  if (!allowForgotFromIp(req.ip)) throw new HttpError(429, "Too many tries. Wait a while and try again.");
  const normalizedEmail = email.trim().toLowerCase();
  inBackground(async () => {
    if (!allowResetMail(normalizedEmail)) return;
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || user.banned) return;
    await sendResetEmail(user, await createEmailToken(user._id, "reset"));
  });
  res.json({ ok: true });
});

// POST /api/auth/reset { token, password } -> new password; every login of the account ends
router.post("/reset", async (req, res) => {
  const { token, password } = req.body;
  const problem = checkPassword(password); // before using the link up
  if (problem) throw badRequest(problem);
  const userId = await useEmailToken(token, "reset");
  const user = userId ? await User.findById(userId) : null;
  if (!user || user.banned) throw badRequest("This link doesn't work any more. Ask for a new one.");
  // Having received the link also proves the address.
  await User.updateOne({ _id: userId }, { passwordHash: await hashPassword(password), emailVerified: true });
  await Promise.all([AuthSession.deleteMany({ userId }), EmailToken.deleteMany({ userId })]);
  disconnectUser(userId);
  res.json({ ok: true });
});

// POST /api/auth/logout
router.post("/logout", async (req, res) => {
  await endSession(req, res);
  res.json({ ok: true });
});

export default router;
