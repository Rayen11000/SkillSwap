import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { connectDb } from "./db.js";
import catalogRoutes from "./routes/catalog.js";
import userRoutes from "./routes/users.js";
import requestRoutes from "./routes/requests.js";
import sessionRoutes from "./routes/sessions.js";
import practiceRoutes from "./routes/practice.js";
import reviewRoutes from "./routes/reviews.js";
import authRoutes from "./routes/auth.js";
import reportRoutes from "./routes/reports.js";
import swipeRoutes from "./routes/swipes.js";
import planRoutes from "./routes/plan.js";
import searchRoutes from "./routes/search.js";
import matchRoutes from "./routes/matches.js";
import { handleWebhook } from "./billing.js";
import chatRoutes from "./routes/chat.js";
import notificationRoutes from "./routes/notifications.js";
import { startRealtime } from "./realtime.js";
import { startReminders } from "./reminders.js";
import blockRoutes from "./routes/blocks.js";
import adminRoutes from "./routes/admin.js";
import { requireAuth, requireAdmin } from "./auth.js";
import { UPLOADS_DIR } from "./storage.js";
import User from "./models/User.js";
import { describeMail, getMailWarnings } from "./mail.js";
import { checkJwtSecret } from "./jwtSecret.js";

const app = express();
app.set("trust proxy", "loopback");
// Before everything else: Stripe signs the raw body, and can't follow the JSON rule below. The signature replaces it.
app.post("/api/stripe/webhook", express.raw({ type: () => true, limit: "1mb" }), handleWebhook);
app.use(express.json({ limit: "100kb" }));

// Changes must be sent as JSON. Browsers can't send cross-site JSON with cookies without
// asking first, so together with the SameSite cookie this blocks forged requests (CSRF).
// Photo uploads can't be JSON, so that one route needs a custom header instead: browsers also
// ask first before sending one cross-site, and this server never says yes.
const PHOTO_PATH = /^\/users\/[^/]+\/photo\/?$/;
app.use("/api", (req, res, next) => {
  const isPhotoUpload =
    req.method === "POST" &&
    PHOTO_PATH.test(req.path) &&
    req.is("multipart/form-data") &&
    req.get("X-Requested-With") === "SkillSwap";
  if (req.method !== "GET" && !isPhotoUpload && !req.is("application/json")) {
    return res.status(415).json({ error: "Send requests as JSON." });
  }
  next();
});

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);

// Everything below needs a logged-in user (sets req.userId).
app.use("/api", requireAuth);
app.use("/api", catalogRoutes);
app.use("/api/users", userRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/plan", planRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/swipes", swipeRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/blocks", blockRoutes);
app.use("/api/admin", requireAdmin, adminRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

// Uploaded photos. Public, like any profile picture link.
app.use("/uploads", express.static(UPLOADS_DIR, {
  index: false,
  maxAge: "7d",
  setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
}));
app.use("/uploads", (req, res) => res.status(404).json({ error: "Not found." }));

// In production, serve the built React app (client/dist) from the same server.
const clientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("/{*any}", (req, res) => res.sendFile("index.html", { root: clientDist }));
}

// Turns thrown errors into { error: "message" } JSON.
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON." });
  // An id that isn't a string (e.g. an object) is the caller's mistake, not a server failure.
  if (error.name === "CastError") return res.status(400).json({ error: "Invalid id." });
  if (error.status) return res.status(error.status).json({ error: error.message, code: error.code });
  console.error(error);
  res.status(500).json({ error: "Something went wrong on the server." });
});

checkJwtSecret(); // production stops here without a strong JWT_SECRET
await connectDb();
// Data from before structured skills can't be read (and could be overwritten) by this version.
const hasOldSkills = { $or: [{ skillsToTeach: { $type: "string" } }, { skillsToLearn: { $type: "string" } }] };
if (await User.collection.findOne(hasOldSkills)) {
  console.error("\n✖ This database still has the old skill format. Set DB_NAME in server/.env to the development database,");
  console.error("  or migrate this one with: npm run migrate:skills (see docs/backend.md).\n");
  process.exit(1);
}
const port = Number(process.env.PORT) || 4000;
// Express also calls this when starting fails (e.g. another server already uses the port).
const server = app.listen(port, (error) => {
  if (error) {
    console.error(error.code === "EADDRINUSE" ? `✖ Port ${port} is already in use. Stop the other server first.` : error.message);
    process.exit(1);
  }
  console.log(`✔ SkillSwap API running on http://localhost:${port}`);
  console.log(`  ${describeMail()}`);
  for (const warning of getMailWarnings()) console.warn(`  ⚠ ${warning}`);
});
startRealtime(server);
startReminders();
