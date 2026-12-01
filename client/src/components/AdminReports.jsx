import { useState } from "react";
import ChoiceChips from "./ChoiceChips.jsx";
import ConfirmButton from "./ConfirmButton.jsx";
import PagedList from "./PagedList.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatDate } from "../utils/userUtils.js";

const STATUSES = [
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
  { value: "dismissed", label: "Dismissed" },
];

// Admin: the report queue, with resolve / dismiss.
function AdminReports({ adminApi, reasons, onAction }) {
  const [status, setStatus] = useState("open");
  const reasonLabel = (value) => (reasons.find((r) => r.value === value) || { label: value }).label;
  const name = (user) => (user ? user.name : "Deleted user");

  return (
    <>
      <div className="admin__filter">
        <ChoiceChips name="report-status" legend="Report status" hideLegend options={STATUSES} value={status} onChange={setStatus} />
      </div>
      <PagedList
        listKey={status}
        load={(page) => adminApi.getReports(status, page)}
        emptyText={status === "open" ? "No open reports. All caught up." : `No ${status} reports.`}
        label="Reports"
        renderItem={(report, reload) => (
          <li key={report.id} className="row admin-row">
            <div className="admin-row__main">
              <div className="admin-row__text">
                <div className="request-row__title">
                  <strong>{name(report.reported)}</strong>
                  <StatusBadge status={report.status} />
                  {report.reported && report.reported.banned && <StatusBadge status="banned" />}
                </div>
                <span>{reasonLabel(report.reason)}</span>
                <p className="request-row__message admin-row__wrap">“{report.description}”</p>
                <span className="label">
                  Reported by {name(report.reporter)} on {formatDate(report.createdAt)}
                  {report.closedAt && `. Closed ${formatDate(report.closedAt)}`}
                </span>
              </div>
            </div>
            {report.status === "open" && (
              <div className="admin-row__actions">
                <ConfirmButton
                  label="Dismiss"
                  question="Close this report without action?"
                  confirmLabel="Dismiss"
                  onConfirm={() => onAction(() => adminApi.closeReport(report.id, "dismissed"), "Report dismissed", reload)}
                />
                <ConfirmButton
                  label="Resolve"
                  question={`Mark this report about ${name(report.reported)} as resolved?`}
                  confirmLabel="Resolve"
                  onConfirm={() => onAction(() => adminApi.closeReport(report.id, "resolved"), "Report resolved", reload)}
                />
              </div>
            )}
          </li>
        )}
      />
    </>
  );
}

export default AdminReports;
