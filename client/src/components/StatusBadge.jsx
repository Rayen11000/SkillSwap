// Pill showing a request or session status, or that it's a practice (not a swap). Colour always comes with a text label.
const LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Declined",
  upcoming: "Upcoming",
  completed: "Completed",
  practice: "Practice",
};

function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{LABELS[status] || status}</span>;
}

export default StatusBadge;
