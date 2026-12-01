// Builds calendar (.ics) files. Sessions have no time zone or length, so events use local time and last an hour.

const SESSION_MINUTES = 60;

const escapeText = (text) => text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

// Lines may be at most 75 bytes; longer ones continue on the next line after a space.
function foldLine(line) {
  const encoder = new TextEncoder();
  const lines = [];
  let current = "";
  for (const char of line) {
    if (encoder.encode(current + char).length > 74) {
      lines.push(current);
      current = char;
    } else {
      current += char;
    }
  }
  return [...lines, current].join("\r\n ");
}

const pad = (n) => String(n).padStart(2, "0");
const toLocalStamp = (date) =>
  `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;

// title: e.g. "SkillSwap with Mateo Ruiz". description: what it's about.
export function buildIcs(session, title, description) {
  const start = new Date(`${session.date}T${session.time}:00`);
  const end = new Date(start.getTime() + SESSION_MINUTES * 60_000);
  const place = session.format === "online" ? session.link : session.location;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SkillSwap//Sessions//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    // The same id each time, so adding a changed session again replaces the old entry.
    `UID:${session.id}@skillswap`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART:${toLocalStamp(start)}`,
    `DTEND:${toLocalStamp(end)}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(session.format === "online" ? `${description}\n${session.link}` : description)}`,
    `LOCATION:${escapeText(place || "")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

// Saves text as a file on the visitor's device.
export function downloadFile(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
