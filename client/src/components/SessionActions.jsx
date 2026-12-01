import { CalendarPlus, Pencil } from "lucide-react";
import ConfirmButton from "./ConfirmButton.jsx";

// What you can do with an upcoming session: add it to your calendar, change it or cancel it.
// onCancel(reason) returns a promise.
function SessionActions({ session, partnerName, onAddToCalendar, onEdit, onCancel }) {
  return (
    <div className="session-actions">
      <button type="button" className="btn btn--text" onClick={() => onAddToCalendar(session)}>
        <CalendarPlus aria-hidden="true" />
        Add to calendar
      </button>
      <button type="button" className="btn btn--text" onClick={() => onEdit(session.id)}>
        <Pencil aria-hidden="true" />
        Edit
      </button>
      <ConfirmButton
        label="Cancel session"
        variant="text"
        question={`Cancel this session? ${partnerName} is told.`}
        confirmLabel="Cancel session"
        reasonLabel="Reason (optional)"
        reasonMax={200}
        onConfirm={onCancel}
      />
    </div>
  );
}

export default SessionActions;
