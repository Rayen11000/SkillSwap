import { ArrowLeftRight, CalendarPlus, Check, X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatDate } from "../utils/userUtils.js";

// One exchange request on the dashboard, with the actions that fit its status and direction.
function RequestRow({ request, partner, iTeach, iLearn, direction, canSchedule, onAccept, onDecline, onSchedule, onOpenProfile }) {
  const isIncomingPending = direction === "received" && request.status === "pending";

  return (
    <li className="row request-row">
      <div className="request-row__who">
        <Avatar src={partner.photo} name={partner.name} size="md" />
        <div className="request-row__text">
          <div className="request-row__title">
            <button type="button" className="link-button" onClick={() => onOpenProfile(partner.id)}>
              {partner.name}
            </button>
            {request.type === "practice" && <StatusBadge status="practice" />}
            <StatusBadge status={request.status} />
          </div>
          <p className="request-row__swap">
            {request.type === "practice" ? (
              <span>
                Practise <strong>{iLearn.name}</strong> together
              </span>
            ) : (
              <>
                You teach <strong>{iTeach.name}</strong>
                <ArrowLeftRight aria-hidden="true" />
                you learn <strong>{iLearn.name}</strong>
              </>
            )}
          </p>
          <p className="request-row__message">“{request.message}”</p>
          <span className="label">
            {direction === "received" ? "Received" : "Sent"} {formatDate(request.createdAt)}
          </span>
        </div>
      </div>

      {(isIncomingPending || canSchedule) && (
        <div className="request-row__actions">
          {isIncomingPending && (
            <>
              <button type="button" className="btn btn--secondary" onClick={() => onDecline(request.id)}>
                <X aria-hidden="true" />
                Decline
              </button>
              <button type="button" className="btn btn--primary" onClick={() => onAccept(request.id)}>
                <Check aria-hidden="true" />
                Accept
              </button>
            </>
          )}
          {canSchedule && (
            <button type="button" className="btn btn--secondary" onClick={() => onSchedule(request.id)}>
              <CalendarPlus aria-hidden="true" />
              Schedule session
            </button>
          )}
        </div>
      )}
    </li>
  );
}

export default RequestRow;
