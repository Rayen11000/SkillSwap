// Pill showing a request or session status, that it's a practice (not a swap), a report's status, or an account's. Colour always comes with a text label.
const LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Declined",
  upcoming: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
  practice: "Practice",
  open: "Open",
  resolved: "Resolved",
  dismissed: "Dismissed",
  banned: "Banned",
  unverified: "Email not confirmed",
  admin: "Admin",
  premium: "Premium",
  free: "Free",
};

function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{LABELS[status] || status}</span>;
}

export default StatusBadge;
