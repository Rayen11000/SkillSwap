// "Your session is tomorrow": checked every 15 minutes while the server runs. The notification key makes sure
// each person gets it once per session and time. Sessions have no time zone, so "tomorrow" is the server's date.
import Session from "./models/Session.js";
import { notify } from "./notify.js";

function getTomorrowISO() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

async function sendReminders() {
  const sessions = await Session.find({ status: "upcoming", date: getTomorrowISO() });
  for (const session of sessions) {
    for (const userId of session.participants) {
      const actorId = session.participants.find((id) => id !== userId);
      await notify(userId, "session_reminder", {
        actorId,
        key: `reminder:${session._id}:${session.date}T${session.time}`,
        time: session.time,
      });
    }
  }
}

export function startReminders() {
  const run = () => sendReminders().catch((error) => console.error("Reminders:", error.message));
  run();
  setInterval(run, 15 * 60_000).unref();
}
