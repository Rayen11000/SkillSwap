// Pure helpers for exchange requests, sessions and reviews.
// No React, no data imports — ready to move to the backend.

// Today's date as "YYYY-MM-DD" in local time.
export function getTodayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// The other person in a request or session.
export function getPartnerId(item, meId) {
  if (item.participants) return item.participants.find((id) => id !== meId);
  return item.fromUserId === meId ? item.toUserId : item.fromUserId;
}

// The most recent request of one type between two users (either direction), or null.
export function getLatestRequestBetween(requests, userA, userB, type = "swap") {
  return (
    requests
      .filter(
        (r) =>
          r.type === type &&
          ((r.fromUserId === userA && r.toUserId === userB) || (r.fromUserId === userB && r.toUserId === userA))
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] || null
  );
}

// A user can send a new request unless one of that type is already pending or accepted.
export function canRequestExchange(requests, meId, otherId, type = "swap") {
  const latest = getLatestRequestBetween(requests, meId, otherId, type);
  return !latest || latest.status === "rejected";
}

// Requests split by direction for `meId`, newest first.
export function getRequestsForUser(requests, meId) {
  const sorted = [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {
    received: sorted.filter((r) => r.toUserId === meId),
    sent: sorted.filter((r) => r.fromUserId === meId),
  };
}

export function countByStatus(requests) {
  return requests.reduce(
    (counts, r) => ({ ...counts, [r.status]: counts[r.status] + 1 }),
    { pending: 0, accepted: 0, rejected: 0 }
  );
}

// What each side teaches in a request, from `meId`'s point of view.
// In a practice request both sides are the same skill.
export function getSwapSides(request, meId) {
  const iSent = request.fromUserId === meId;
  return {
    iTeach: iSent ? request.skillOffered : request.skillWanted,
    iLearn: iSent ? request.skillWanted : request.skillOffered,
  };
}

// Sessions `meId` takes part in, split into upcoming (soonest first), past and cancelled (latest first).
export function getSessionsForUser(sessions, meId) {
  const mine = sessions.filter((s) => s.participants.includes(meId));
  const key = (s) => `${s.date}T${s.time}`;
  return {
    upcoming: mine.filter((s) => s.status === "upcoming").sort((a, b) => key(a).localeCompare(key(b))),
    cancelled: mine.filter((s) => s.status === "cancelled").sort((a, b) => key(b).localeCompare(key(a))),
    past: mine.filter((s) => s.status === "completed").sort((a, b) => key(b).localeCompare(key(a))),
  };
}

// Accepted requests involving `meId` that have no upcoming session yet.
export function getRequestsToSchedule(requests, sessions, meId) {
  return requests.filter(
    (r) =>
      r.status === "accepted" &&
      (r.fromUserId === meId || r.toUserId === meId) &&
      !sessions.some((s) => s.requestId === r.id && s.status === "upcoming")
  );
}

// A session can be marked done once its day has come.
export function canCompleteSession(session, todayISO) {
  return session.status === "upcoming" && session.date <= todayISO;
}

export function getReviewBy(reviews, sessionId, reviewerId) {
  return reviews.find((r) => r.sessionId === sessionId && r.reviewerId === reviewerId) || null;
}

// "2026-11-21" -> { day: "21", month: "Nov", weekday: "Sat" }
export function splitDate(isoDate) {
  const date = new Date(`${isoDate}T12:00:00`);
  return {
    day: String(date.getDate()),
    month: date.toLocaleDateString("en-GB", { month: "short" }),
    weekday: date.toLocaleDateString("en-GB", { weekday: "short" }),
  };
}

// Returns { field: message } for an invalid request draft.
export function validateRequest(draft) {
  const errors = {};
  if (!draft.skillOffered) errors.skillOffered = "Pick a skill you'll teach.";
  if (!draft.skillWanted) errors.skillWanted = "Pick a skill you want to learn.";
  if (!draft.message.trim()) errors.message = "Add a short message so they know what you have in mind.";
  if (draft.message.length > 300) errors.message = "Keep your message under 300 characters.";
  return errors;
}

// Returns { field: message } for an invalid session draft.
export function validateSession(draft, todayISO) {
  const errors = {};
  if (!draft.date) errors.date = "Pick a date.";
  else if (draft.date < todayISO) errors.date = "Pick today or a later date.";
  if (!draft.time) errors.time = "Pick a time.";
  if (draft.format === "online" && draft.link.trim() && !/^https?:\/\/\S+$/.test(draft.link.trim())) {
    errors.link = "Use a meeting link starting with http:// or https://, or leave it empty.";
  }
  if (draft.format === "in-person" && !draft.location.trim()) {
    errors.location = "Add where you'll meet.";
  }
  return errors;
}

// Returns { field: message } for an invalid report draft (same rules as server/src/validation.js checkReport).
export function validateReport(draft) {
  const errors = {};
  if (!draft.reason) errors.reason = "Choose a reason.";
  if (draft.description.trim().length < 10) errors.description = "Describe what happened in at least 10 characters.";
  if (draft.description.length > 1000) errors.description = "Keep your description under 1000 characters.";
  return errors;
}

// Returns { field: message } for an invalid review draft.
export function validateReview(draft) {
  const errors = {};
  if (!draft.rating) errors.rating = "Choose a rating from 1 to 5 stars.";
  if (!draft.comment.trim()) errors.comment = "Write a sentence or two about the session.";
  if (draft.comment.length > 280) errors.comment = "Keep your review under 280 characters.";
  return errors;
}
