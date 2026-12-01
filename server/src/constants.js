// Choices used across the app, sent to the client by GET /api/skill-options.

// Lowest first: the order is used to compare levels.
export const LEVELS = ["beginner", "intermediate", "advanced"];

// Languages a session can be held in.
export const LANGUAGES = [
  "English",
  "French",
  "Spanish",
  "Arabic",
  "German",
  "Italian",
  "Portuguese",
  "Japanese",
  "Chinese",
  "Korean",
  "Russian",
  "Turkish",
  "Dutch",
  "Swedish",
  "Hindi",
];

export const REQUEST_TYPES = ["swap", "practice"];

export const REPORT_REASONS = [
  { value: "spam", label: "Spam or scam" },
  { value: "harassment", label: "Harassment" },
  { value: "fake", label: "Fake profile" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "no-show", label: "Didn't show up" },
  { value: "other", label: "Something else" },
];

export const REPORT_STATUSES = ["open", "resolved", "dismissed"];
