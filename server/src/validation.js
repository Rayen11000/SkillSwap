// Server-side checks. They mirror client/src/utils (validateProfile, validateRequest,
// validateSession, validateReview) so the server never trusts the browser alone.
// Each returns the first problem as a string, or null when the input is valid.

const URL_PATTERN = /^https?:\/\/\S+$/;

export function getTodayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const isText = (value) => typeof value === "string";
const isIdList = (value) => Array.isArray(value) && value.every(isText);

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
  if (!isIdList(profile.skillsToTeach) || profile.skillsToTeach.length === 0) return "Pick at least one skill you can teach.";
  if (!isIdList(profile.skillsToLearn) || profile.skillsToLearn.length === 0) return "Pick at least one skill you want to learn.";
  const all = [...profile.skillsToTeach, ...profile.skillsToLearn];
  if (all.some((id) => !validSkillIds.has(id))) return "One of the selected skills doesn't exist.";
  if (profile.skillsToTeach.some((id) => profile.skillsToLearn.includes(id))) {
    return "A skill can't be in both your teach and learn lists.";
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
  if (draft.format === "online" && !(isText(draft.link) && URL_PATTERN.test(draft.link.trim()))) {
    return "Add a meeting link starting with http:// or https://.";
  }
  if (draft.format === "in-person" && !(isText(draft.location) && draft.location.trim())) {
    return "Add where you'll meet.";
  }
  return null;
}

export function checkReview(draft) {
  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) return "Choose a rating from 1 to 5 stars.";
  if (!isText(draft.comment) || !draft.comment.trim()) return "Write a sentence or two about the session.";
  if (draft.comment.length > 280) return "Keep your review under 280 characters.";
  return null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkSignup({ name, email, password }) {
  if (!isText(name) || !name.trim()) return "Add your name.";
  if (name.trim().length > 60) return "Keep your name under 60 characters.";
  if (!isText(email) || !EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address.";
  if (!isText(password) || password.length < 8) return "Use at least 8 characters for your password.";
  if (password.length > 200) return "That password is too long.";
  return null;
}
