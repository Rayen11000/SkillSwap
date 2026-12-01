// Pure helpers for chat and notifications.

// Adds messages to a list without duplicates, oldest first.
export function mergeMessages(list, added) {
  const known = new Set(list.map((message) => message.id));
  return [...list, ...added.filter((message) => !known.has(message.id))].sort((a, b) => a.seq - b.seq);
}

// Number of the last message the other person sent, or 0.
export function getLastIncomingSeq(messages, partnerId) {
  return messages.reduce((last, message) => (message.senderId === partnerId ? Math.max(last, message.seq) : last), 0);
}

// "14:05" today, otherwise "29 Nov, 14:05"
export function formatMessageTime(iso) {
  const date = new Date(iso);
  const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (date.toDateString() === new Date().toDateString()) return time;
  return `${date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${time}`;
}

// Returns an error message for a chat message, or null (same rules as server/src/validation.js checkMessage).
export function validateMessage(text) {
  if (!text.trim()) return "Write a message first.";
  if (text.length > 2000) return "Keep your message under 2000 characters.";
  return null;
}
