import { Clock, MapPin, Video, CheckCheck, Star } from "lucide-react";
import Avatar from "./Avatar.jsx";
import RatingStars from "./RatingStars.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { splitDate } from "../utils/exchangeUtils.js";

// One session in the list: date block, partner, skills, time, place or link, and its next action.
// `children` is where SessionsPage puts the ReviewForm or the edit form when it's open; `actions` goes under the details.
function SessionCard({ session, partner, iTeach, iLearn, canComplete, myReview, isReviewing, onComplete, onStartReview, onOpenProfile, actions, children }) {
  const date = splitDate(session.date);
  const isCancelled = session.status === "cancelled";
  const isPast = session.status === "completed";
  const isOver = isPast || isCancelled;

  return (
    <li className="row session">
      <div className="session__main">
        <div className={`date-block${isOver ? " date-block--past" : ""}`} aria-hidden="true">
          <span className="date-block__month">{date.month}</span>
          <span className="date-block__day">{date.day}</span>
          <span className="date-block__weekday">{date.weekday}</span>
        </div>

        <div className="session__body">
          <div className="session__title">
            <Avatar src={partner.photo} name={partner.name} size="sm" />
            <button type="button" className="link-button" onClick={() => onOpenProfile(partner.id)}>
              {partner.name}
            </button>
            {session.type === "practice" && <StatusBadge status="practice" />}
            {isCancelled && <StatusBadge status="cancelled" />}
          </div>
          <p className="session__swap">
            {session.type === "practice" ? (
              <>
                Practise <strong>{iLearn.name}</strong> together
              </>
            ) : (
              <>
                You teach <strong>{iTeach.name}</strong>, you learn <strong>{iLearn.name}</strong>
              </>
            )}
          </p>
          <ul className="session__meta">
            <li>
              <Clock aria-hidden="true" />
              {session.time}
            </li>
            {session.format === "online" ? (
              <li>
                <Video aria-hidden="true" />
                {isOver ? (
                  "Online"
                ) : (
                  <a href={session.link} target="_blank" rel="noreferrer">Join online</a>
                )}
              </li>
            ) : (
              <li>
                <MapPin aria-hidden="true" />
                {session.location}
              </li>
            )}
          </ul>
          {isCancelled && session.cancelledBy && (
            <p className="session__reason">
              Cancelled by {session.cancelledBy === partner.id ? partner.name : "you"}.
              {session.cancelReason && ` Reason: ${session.cancelReason}`}
            </p>
          )}
          {actions}
        </div>

        <div className="session__actions">
          {canComplete && (
            <button type="button" className="btn btn--secondary" onClick={() => onComplete(session.id)}>
              <CheckCheck aria-hidden="true" />
              Mark as done
            </button>
          )}
          {isPast && !myReview && !isReviewing && (
            <button type="button" className="btn btn--secondary" onClick={() => onStartReview(session.id)}>
              <Star aria-hidden="true" />
              Leave a review
            </button>
          )}
          {isPast && myReview && (
            <span className="session__reviewed">
              <span className="label">You rated</span>
              <RatingStars average={myReview.rating} count={1} showCount={false} />
            </span>
          )}
        </div>
      </div>
      {children}
    </li>
  );
}

export default SessionCard;
