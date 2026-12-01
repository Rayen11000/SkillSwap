import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { connectDb } from "./db.js";
import catalogRoutes from "./routes/catalog.js";
import userRoutes from "./routes/users.js";
import requestRoutes from "./routes/requests.js";
import sessionRoutes from "./routes/sessions.js";
import reviewRoutes from "./routes/reviews.js";
import authRoutes from "./routes/auth.js";
import { requireAuth } from "./auth.js";

const app = express();
app.set("trust proxy", "loopback");
app.use(express.json({ limit: "100kb" }));

// Changes must be sent as JSON. Browsers can't send cross-site JSON with cookies without
// asking first, so together with the SameSite cookie this blocks forged requests (CSRF).
app.use("/api", (req, res, next) => {
  if (req.method !== "GET" && !req.is("application/json")) {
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
app.use("/api/requests", requestRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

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
  if (error.status) return res.status(error.status).json({ error: error.message });
  console.error(error);
  res.status(500).json({ error: "Something went wrong on the server." });
});

await connectDb();
const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`✔ SkillSwap API running on http://localhost:${port}`));
