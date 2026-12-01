// Everything here needs an admin (requireAdmin in index.js). Actions are recorded in AdminLog.
// Responses list their fields one by one, so private ones (password hashes) can never slip in.
import { Router } from "express";
import User from "../models/User.js";
import Session from "../models/Session.js";
import Review from "../models/Review.js";
import Report from "../models/Report.js";
import AdminLog from "../models/AdminLog.js";
import AuthSession from "../models/AuthSession.js";
import { HttpError, badRequest } from "../errors.js";
import { checkAdminNote } from "../validation.js";
import { REPORT_STATUSES } from "../constants.js";
import { deleteAvatar } from "../storage.js";
import { DAY, PREMIUM_DAYS, isPremium } from "../plans.js";
import { cancelSubscriptionNow } from "../billing.js";
import { notify } from "../notify.js";
import { dataChanged, disconnectUser } from "../realtime.js";
import { cancelUpcomingSessions } from "../cancelSessions.js";

const router = Router();
const PAGE_SIZE = 20;

const log = (req, action, targetId, details = "") =>
  AdminLog.create({ adminId: req.userId, action, targetId, details, createdAt: new Date().toISOString() });

const brief = (user) => (user ? { id: user._id, name: user.name, photo: user.photo, banned: user.banned } : null);

async function getBriefs(ids) {
  const users = await User.find({ _id: { $in: [...new Set(ids)] } });
  return (id) => brief(users.find((user) => user._id === id));
}

// Reads ?page= and returns one page: { items, total, page, pages }
async function paginate(req, Model, filter, sort) {
  const total = await Model.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(req.query.page, 10) || 1));
  const items = await Model.find(filter).sort(sort).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE);
  return { items, total, page, pages };
}

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  const [users, premiumUsers, bannedUsers, sessions, completedSessions, openReports] = await Promise.all([
    User.countDocuments({ role: { $ne: "admin" } }),
    User.countDocuments({ plan: "premium", premiumUntil: { $gt: new Date() } }),
    User.countDocuments({ banned: true }),
    Session.countDocuments(),
    Session.countDocuments({ status: "completed" }),
    Report.countDocuments({ status: "open" }),
  ]);
  res.json({ users, premiumUsers, bannedUsers, sessions, completedSessions, openReports });
});

// GET /api/admin/users?search=&page= -> name or email contains the text
router.get("/users", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  const pattern = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = search ? { $or: ["name", "email"].map((field) => ({ [field]: { $regex: pattern, $options: "i" } })) } : {};
  const { items, ...rest } = await paginate(req, User, filter, { name: 1, _id: 1 });
  res.json({
    ...rest,
    items: items.map((user) => ({
      ...brief(user),
      email: user.email,
      role: user.role,
      location: user.location,
      joinedAt: user.joinedAt,
      emailVerified: user.emailVerified !== false,
      premium: isPremium(user),
      premiumUntil: isPremium(user) ? user.premiumUntil : null,
    })),
  });
});

async function findManagedUser(req) {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found.");
  if (user._id === req.userId) throw badRequest("You can't do this to your own account.");
  if (user.role === "admin") throw new HttpError(403, "You can't do this to another admin.");
  return user;
}

// PATCH /api/admin/users/:id { banned, reason } -> ban (ends all their logins) or unban
router.patch("/users/:id", async (req, res) => {
  const { banned, reason = "" } = req.body;
  if (typeof banned !== "boolean") throw badRequest("Banned must be true or false.");
  const problem = checkAdminNote(reason);
  if (problem) throw badRequest(problem);
  const user = await findManagedUser(req);
  // The condition makes two clicks (or two admins) at once count, and log, only once.
  const changed = await User.updateOne(
    { _id: user._id, role: { $ne: "admin" }, banned: banned ? { $ne: true } : true },
    { banned }
  );
  if (changed.modifiedCount === 0) throw new HttpError(409, banned ? "This user is already banned." : "This user isn't banned.");
  if (banned) {
    await AuthSession.deleteMany({ userId: user._id });
    disconnectUser(user._id);
    await cancelUpcomingSessions(user._id);
  }
  await log(req, banned ? "user.ban" : "user.unban", user._id, reason.trim());
  res.json({ ...brief(user), banned });
});

// PATCH /api/admin/users/:id/plan { premium } -> grant 30 days (added to what's left), or revoke at once
router.patch("/users/:id/plan", async (req, res) => {
  const { premium } = req.body;
  if (typeof premium !== "boolean") throw badRequest("Premium must be true or false.");
  const user = await findManagedUser(req);
  if (premium) {
    const start = isPremium(user) ? user.premiumUntil.getTime() : Date.now();
    user.set({ plan: "premium", premiumUntil: new Date(start + PREMIUM_DAYS * DAY), planCancelled: false });
  } else {
    if (!isPremium(user)) throw new HttpError(409, "This user doesn't have Premium.");
    // Stop the payments first: if that fails, nothing changes.
    if (user.stripeSubscriptionId) await cancelSubscriptionNow(user.stripeSubscriptionId);
    user.set({
      plan: "free",
      premiumUntil: null,
      planCancelled: false,
      stripeSubscriptionId: null,
      stripeEventAt: Math.floor(Date.now() / 1000), // ignore older Stripe events
    });
  }
  await user.save();
  dataChanged(user._id);
  await log(req, premium ? "user.grant-premium" : "user.revoke-premium", user._id, premium ? `${PREMIUM_DAYS} days` : "");
  res.json({ premium: isPremium(user), premiumUntil: user.premiumUntil });
});

// DELETE /api/admin/users/:id/photo -> removes their profile photo
router.delete("/users/:id/photo", async (req, res) => {
  const user = await findManagedUser(req);
  if (!user.photo) throw new HttpError(409, "This user has no photo.");
  const oldPhoto = user.photo;
  user.photo = "";
  await user.save();
  await deleteAvatar(user._id, oldPhoto);
  await log(req, "user.remove-photo", user._id);
  res.json(brief(user));
});

// GET /api/admin/reports?status=open&page=
router.get("/reports", async (req, res) => {
  const status = REPORT_STATUSES.includes(req.query.status) ? req.query.status : "open";
  const { items, ...rest } = await paginate(req, Report, { status }, { createdAt: -1, _id: 1 });
  const briefOf = await getBriefs(items.flatMap((r) => [r.reporterId, r.reportedId]));
  res.json({
    ...rest,
    items: items.map((r) => ({
      id: r._id,
      reason: r.reason,
      description: r.description,
      status: r.status,
      createdAt: r.createdAt,
      closedAt: r.closedAt,
      reporter: briefOf(r.reporterId),
      reported: briefOf(r.reportedId),
    })),
  });
});

// PATCH /api/admin/reports/:id { status: resolved | dismissed }
router.patch("/reports/:id", async (req, res) => {
  const { status } = req.body;
  if (status !== "resolved" && status !== "dismissed") throw badRequest("Status must be resolved or dismissed.");
  const report = await Report.findById(req.params.id);
  if (!report) throw new HttpError(404, "Report not found.");
  const closed = await Report.updateOne(
    { _id: report._id, status: "open" },
    { status, closedBy: req.userId, closedAt: new Date().toISOString() }
  );
  if (closed.modifiedCount === 0) throw new HttpError(409, "This report is already closed.");
  await notify(report.reporterId, "report_reviewed");
  await log(req, `report.${status}`, report._id, `Report about ${report.reportedId} (${report.reason})`);
  res.json({ ok: true });
});

// GET /api/admin/reviews?page= -> newest first
router.get("/reviews", async (req, res) => {
  const { items, ...rest } = await paginate(req, Review, {}, { createdAt: -1, _id: 1 });
  const briefOf = await getBriefs(items.flatMap((r) => [r.reviewerId, r.revieweeId]));
  res.json({
    ...rest,
    items: items.map((r) => ({
      id: r._id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      reviewer: briefOf(r.reviewerId),
      reviewee: briefOf(r.revieweeId),
    })),
  });
});

// DELETE /api/admin/reviews/:id
router.delete("/reviews/:id", async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new HttpError(404, "Review not found.");
  await log(req, "review.delete", review._id, `${review.rating} stars by ${review.reviewerId} about ${review.revieweeId}: "${review.comment}"`);
  res.json({ ok: true });
});

// GET /api/admin/log?page= -> newest first
router.get("/log", async (req, res) => {
  const { items, ...rest } = await paginate(req, AdminLog, {}, { createdAt: -1, _id: 1 });
  const briefOf = await getBriefs(items.flatMap((entry) => [entry.adminId, entry.targetId]));
  res.json({
    ...rest,
    items: items.map((entry) => ({
      id: entry._id,
      action: entry.action,
      targetId: entry.targetId,
      details: entry.details,
      createdAt: entry.createdAt,
      // "cli" is the make-admin command.
      admin: entry.adminId === "cli" ? { id: "cli", name: "Command line" } : briefOf(entry.adminId),
      target: briefOf(entry.targetId),
    })),
  });
});

export default router;
