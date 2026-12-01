// When a block or ban hides two people from each other, their upcoming sessions are cancelled,
// so nobody turns up for nothing. The message names nobody and gives no reason.
import Session from "./models/Session.js";
import { notify } from "./notify.js";
import { dataChanged } from "./realtime.js";

// Upcoming sessions of `userId` (only those with `partnerId`, when given). The partners are told.
export async function cancelUpcomingSessions(userId, partnerId = null) {
  const sessions = await Session.find({ status: "upcoming", participants: partnerId ? { $all: [userId, partnerId] } : userId });
  for (const { _id, participants, date } of sessions) {
    const cancelled = await Session.updateOne({ _id, status: "upcoming" }, { status: "cancelled" });
    if (cancelled.modifiedCount === 0) continue;
    const other = participants.find((id) => id !== userId);
    await notify(other, "session_ended", { date });
    dataChanged(other);
  }
}
