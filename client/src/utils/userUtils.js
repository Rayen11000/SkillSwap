// Pure helper functions for users, skills and reviews.
// No React, no data imports: everything is passed in, so these can move to the
// Express backend later unchanged.

export function getUserById(users, id) {
  return users.find((user) => user.id === id) || null;
}

// Keeps the order of `ids` and drops unknown ids.
export function getSkillsByIds(skills, ids) {
  return ids
    .map((id) => skills.find((skill) => skill.id === id))
    .filter(Boolean);
}

// The user's entry ({ skillId, language, level }) for a skill, or undefined.
export function getSkillEntry(entries, skillId) {
  return entries.find((entry) => entry.skillId === skillId);
}

// Joins a user's entries with the catalogue: [{ id, name, category, language, level }]. Drops unknown ids.
export function getSkillsFromEntries(skills, entries) {
  return entries.flatMap((entry) => {
    const skill = skills.find((s) => s.id === entry.skillId);
    return skill ? [{ ...skill, language: entry.language, level: entry.level }] : [];
  });
}

// "beginner" -> "Beginner"
export function formatLevel(level) {
  return level ? level[0].toUpperCase() + level.slice(1) : "";
}

// Returns [{ category, skills: [...] }] in the order of `categories`.
export function groupSkillsByCategory(skills, categories) {
  return categories
    .map((category) => ({
      category,
      skills: skills.filter((skill) => skill.category === category),
    }))
    .filter((group) => group.skills.length > 0);
}

// Reviews written about a user, newest first.
export function getReviewsForUser(reviews, userId) {
  return reviews
    .filter((review) => review.revieweeId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// { average: number | null, count: number }, average rounded to 1 decimal.
export function getAverageRating(reviews, userId) {
  const received = reviews.filter((review) => review.revieweeId === userId);
  if (received.length === 0) return { average: null, count: 0 };
  const total = received.reduce((sum, review) => sum + review.rating, 0);
  return { average: Math.round((total / received.length) * 10) / 10, count: received.length };
}

export function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

// "2026-10-11T08:00:00Z" or "2026-10-11" -> "11 Oct 2026"
export function formatDate(isoString) {
  const date = new Date(isoString.length === 10 ? `${isoString}T12:00:00` : isoString);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

// Returns a message when a chosen photo can't be uploaded, or null (same rules as server/src/upload.js).
export function validatePhotoFile(file) {
  if (!PHOTO_TYPES.includes(file.type) || !/\.(jpe?g|png|webp)$/i.test(file.name)) return "Use a JPG, PNG or WebP image.";
  if (file.size > MAX_PHOTO_BYTES) return "Use an image under 5 MB.";
  return null;
}

// True for photos stored by the server (not links to other sites).
export function isUploadedPhoto(photo) {
  return photo.startsWith("/uploads/");
}

// Returns { field: message } for invalid fields; empty object when valid.
export function validateProfile(profile) {
  const errors = {};
  if (!profile.name.trim()) errors.name = "Add your name so partners know who you are.";
  if (profile.bio.length > 280) errors.bio = "Keep your bio under 280 characters.";
  if (profile.photo && !isUploadedPhoto(profile.photo) && !/^https?:\/\/\S+$/.test(profile.photo.trim())) {
    errors.photo = "Use a full image link starting with http:// or https://.";
  }
  if (profile.skillsToTeach.length === 0) errors.skillsToTeach = "Pick at least one skill you can teach.";
  if (profile.skillsToLearn.length === 0) errors.skillsToLearn = "Pick at least one skill you want to learn.";
  const incomplete = (entry) => !entry.language || !entry.level;
  if (profile.skillsToTeach.some(incomplete)) errors.skillsToTeach = "Choose a language and level for each skill.";
  if (profile.skillsToLearn.some(incomplete)) errors.skillsToLearn = "Choose a language and level for each skill.";
  return errors;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns { field: message } for the login form.
export function validateLogin(form) {
  const errors = {};
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = "Enter the email you signed up with.";
  if (!form.password) errors.password = "Enter your password.";
  return errors;
}

// Reads an email link: "#verify=..." or "#reset=..." -> { type, token }, or null.
export function parseEmailLink(hash) {
  const match = /^#(verify|reset)=([\w-]{20,100})$/.exec(hash);
  return match ? { type: match[1], token: match[2] } : null;
}

// Returns a message for a new password, or null (same rules as server/src/validation.js checkPassword).
export function validatePassword(password) {
  if (password.length < 8) return "Use at least 8 characters.";
  if (password.length > 200) return "That password is too long.";
  return null;
}

// Returns { field: message } for the sign-up form (same rules as server/src/validation.js checkSignup).
export function validateSignup(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Add your name.";
  else if (form.name.trim().length > 60) errors.name = "Keep your name under 60 characters.";
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (form.password.length < 8) errors.password = "Use at least 8 characters.";
  else if (form.password.length > 200) errors.password = "That password is too long.";
  return errors;
}
