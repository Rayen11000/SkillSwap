import PagedList from "./PagedList.jsx";
import { formatDate } from "../utils/userUtils.js";

const ACTIONS = {
  "user.ban": "banned",
  "user.grant-premium": "gave Premium to",
  "user.revoke-premium": "ended the Premium of",
  "user.make-admin": "gave admin rights to",
  "user.unban": "unbanned",
  "user.remove-photo": "removed the photo of",
  "report.resolved": "resolved report",
  "report.dismissed": "dismissed report",
  "review.delete": "deleted review",
};

// "29 Nov 2026, 14:05"
function formatTime(iso) {
  const time = new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${formatDate(iso)}, ${time}`;
}

// Admin: who did what, when. Newest first.
function AdminLogList({ adminApi }) {
  return (
    <PagedList
      listKey="log"
      load={(page) => adminApi.getLog(page)}
      emptyText="No admin actions yet."
      label="Admin actions"
      renderItem={(entry) => (
        <li key={entry.id} className="row admin-row__text">
          <span>
            <strong>{entry.admin ? entry.admin.name : "Deleted admin"}</strong> {ACTIONS[entry.action] || entry.action}{" "}
            <strong>{entry.target ? entry.target.name : entry.targetId}</strong>
          </span>
          {entry.details && <span className="muted admin-row__wrap">{entry.details}</span>}
          <span className="label">{formatTime(entry.createdAt)}</span>
        </li>
      )}
    />
  );
}

export default AdminLogList;
