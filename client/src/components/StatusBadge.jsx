// Pill showing a request or session status. Colour always comes with a text label.
const LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Declined",
  upcoming: "Upcoming",
  completed: "Completed",
};

function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{LABELS[status] || status}</span>;
}

export default StatusBadge;
