// Server-side checks. They mirror client/src/utils (validateProfile, validateRequest,
// validateSession, validateReview) so the server never trusts the browser alone.
// Each returns the first problem as a string, or null when the input is valid.

import { LANGUAGES, LEVELS, REPORT_REASONS } from "./constants.js";

const URL_PATTERN = /^https?:\/\/\S+$/;

export function getTodayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const isText = (value) => typeof value === "string";
const isSkillEntry = (value) => value !== null && typeof value === "object" && isText(value.skillId);
const isSkillList = (value) => Array.isArray(value) && value.every(isSkillEntry);

// currentPhoto: the photo already saved. An uploaded photo's path can be kept as it is but never typed in,
// so nobody can point their profile at (and later delete) someone else's file.
export function checkProfile(profile, validSkillIds, currentPhoto = "") {
  if (!isText(profile.name) || !profile.name.trim()) return "Add your name so partners know who you are.";
  if (!isText(profile.bio) || profile.bio.length > 280) return "Keep your bio under 280 characters.";
  if (!isText(profile.location)) return "Location must be text.";
  if (!isText(profile.photo)) return "Photo must be text.";
  const photo = profile.photo.trim();
  if (photo && photo !== currentPhoto && !URL_PATTERN.test(photo)) {
    return "Use a full image link starting with http:// or https://.";
  }
  if (!isSkillList(profile.skillsToTeach) || profile.skillsToTeach.length === 0) return "Pick at least one skill you can teach.";
  if (!isSkillList(profile.skillsToLearn) || profile.skillsToLearn.length === 0) return "Pick at least one skill you want to learn.";
  const all = [...profile.skillsToTeach, ...profile.skillsToLearn];
  if (all.some((entry) => !validSkillIds.has(entry.skillId))) return "One of the selected skills doesn't exist.";
  if (all.some((entry) => !LANGUAGES.includes(entry.language))) return "Choose a language for each skill.";
  if (all.some((entry) => !LEVELS.includes(entry.level))) return "Choose a level for each skill.";
  if (new Set(all.map((entry) => entry.skillId)).size !== all.length) {
    return "Each skill can be listed once, either to teach or to learn.";
  }
  return null;
}

export function checkRequestMessage(message) {
  if (!isText(message) || !message.trim()) return "Add a short message so they know what you have in mind.";
  if (message.length > 300) return "Keep your message under 300 characters.";
  return null;
}

export function checkSession(draft) {
  if (!isText(draft.date) || !/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) return "Pick a date.";
  if (draft.date < getTodayISO()) return "Pick today or a later date.";
  if (!isText(draft.time) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time)) return "Pick a time.";
  if (draft.format !== "online" && draft.format !== "in-person") return "Choose online or in person.";
  // An online session without a link gets a Jitsi Meet one.
  const link = draft.link ?? "";
  if (draft.format === "online" && (!isText(link) || (link.trim() && !URL_PATTERN.test(link.trim())))) {
    return "Use a meeting link starting with http:// or https://, or leave it empty.";
  }
  if (draft.format === "online" && link.length > 500) return "That link is too long.";
  if (draft.format === "in-person" && !(isText(draft.location) && draft.location.trim())) {
    return "Add where you'll meet.";
  }
  if (draft.format === "in-person" && draft.location.length > 200) return "Keep the place under 200 characters.";
  return null;
}

export function checkReview(draft) {
  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) return "Choose a rating from 1 to 5 stars.";
  if (!isText(draft.comment) || !draft.comment.trim()) return "Write a sentence or two about the session.";
  if (draft.comment.length > 280) return "Keep your review under 280 characters.";
  return null;
}

export function checkReport(draft) {
  if (!REPORT_REASONS.some((r) => r.value === draft.reason)) return "Choose a reason.";
  if (!isText(draft.description) || draft.description.trim().length < 10) return "Describe what happened in at least 10 characters.";
  if (draft.description.length > 1000) return "Keep your description under 1000 characters.";
  return null;
}

// Optional reason for changing or cancelling a session.
export function checkSessionReason(reason) {
  if (!isText(reason)) return "The reason must be text.";
  if (reason.length > 200) return "Keep the reason under 200 characters.";
  return null;
}

export function checkSearch(q) {
  if (!isText(q) || !q.trim()) return "Type a skill to search for.";
  if (q.length > 50) return "Keep your search under 50 characters.";
  return null;
}

export function checkMessage(text) {
  if (!isText(text) || !text.trim()) return "Write a message first.";
  if (text.length > 2000) return "Keep your message under 2000 characters.";
  return null;
}

export function checkMatchFilters({ language, level, location }) {
  if (!isText(language) || (language && !LANGUAGES.includes(language))) return "Choose a language from the list.";
  if (!isText(level) || (level && !LEVELS.includes(level))) return "Choose a level from the list.";
  if (!isText(location) || location.length > 100) return "Keep the location under 100 characters.";
  return null;
}

// Optional note on an admin action.
export function checkAdminNote(note) {
  if (!isText(note)) return "The reason must be text.";
  if (note.length > 300) return "Keep the reason under 300 characters.";
  return null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkSignup({ name, email, password }) {
  if (!isText(name) || !name.trim()) return "Add your name.";
  if (name.trim().length > 60) return "Keep your name under 60 characters.";
  if (!isText(email) || !EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address.";
  return checkPassword(password);
}

export function checkPassword(password) {
  if (!isText(password) || password.length < 8) return "Use at least 8 characters for your password.";
  if (password.length > 200) return "That password is too long.";
  return null;
}
