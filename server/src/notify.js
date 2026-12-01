// Creates notifications and pushes them to open pages.
import Notification from "./models/Notification.js";
import User from "./models/User.js";
import { createId } from "./models/shared.js";
import { getHiddenUserIds } from "./visibility.js";
import { emitToUser } from "./realtime.js";

// "2026-12-12" -> "12 Dec"
const day = (isoDate) => new Date(`${isoDate}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const why = ({ reason }) => (reason ? ` Reason: ${reason}` : "");

// Text and target page for each type. name: the other person; d: details given to notify().
const TYPES = {
  match: { page: "swipe", text: (name) => `You and ${name} liked each other. It's a match!` },
  request_new: { page: "requests", text: (name, d) => `${name} sent you a ${d.type} request.` },
  request_accepted: { page: "requests", text: (name, d) => `${name} accepted your ${d.type} request.` },
  request_declined: { page: "requests", text: (name, d) => `${name} declined your ${d.type} request.` },
  session_scheduled: { page: "sessions", text: (name, d) => `${name} scheduled a session with you: ${day(d.date)} at ${d.time}.` },
  session_edited: { page: "sessions", text: (name, d) => `${name} changed your session: ${day(d.date)} at ${d.time}.${why(d)}` },
  session_cancelled: { page: "sessions", text: (name, d) => `${name} cancelled your session on ${day(d.date)}.${why(d)}` },
  // After a block or ban: names nobody.
  session_ended: { page: "sessions", text: (name, d) => `Your session on ${day(d.date)} was cancelled.` },
  session_reminder: { page: "sessions", text: (name, d) => `Your session with ${name} is tomorrow at ${d.time}.` },
  review: { page: "profile", text: (name) => `${name} left you a review.` },
  message: { page: "chat", text: (name) => `New message from ${name}.` },
  // The same text whether it was resolved or dismissed, and only to the person who reported.
  report_reviewed: { page: "home", text: () => "An admin reviewed your report. Thank you for telling us." },
};

// key: at most one notification per user and key. With renew, an existing one becomes new again;
// without, it's left alone. Never throws: a notification must not undo the action it's about.
export async function notify(userId, type, { actorId = null, key, renew = false, ...details } = {}) {
  try {
    let name = "";
    if (actorId) {
      const [actor, hidden] = await Promise.all([User.findById(actorId), getHiddenUserIds(userId)]);
      if (!actor || hidden.has(actorId)) return;
      name = actor.name;
    }
    const { page, text } = TYPES[type];
    const fields = { type, actorId, page, text: text(name, details), read: false, createdAt: new Date() };
    if (key && renew) {
      await Notification.updateOne({ userId, key }, { $set: fields, $setOnInsert: { _id: createId("n") } }, { upsert: true });
    } else {
      await Notification.create({ userId, ...fields, ...(key ? { key } : {}) });
    }
    emitToUser(userId, "notifications:changed");
  } catch (error) {
    if (error.code !== 11000) console.error("Notification:", error.message); // 11000: this key was already sent
  }
}
