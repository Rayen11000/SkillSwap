import { ArrowRight, Flag, MapPin, Send } from "lucide-react";
import Avatar from "./Avatar.jsx";
import RatingStars from "./RatingStars.jsx";
import BadgeList from "./BadgeList.jsx";
import StatusBadge from "./StatusBadge.jsx";
import SwapSkills from "./SwapSkills.jsx";

// One suggested partner: who they are, their rating, the match score and the skills that line up both ways.
// requestStatus: null (no request yet) | "pending" | "accepted" | "rejected"
function MatchCard({ match, skills, badges, requestStatus, onOpenProfile, onRequest, onReport }) {
  const { user, rating, score, theyTeachMe, iTeachThem } = match;
  const canRequest = !requestStatus || requestStatus === "rejected";

  return (
    <article className="card match-card">
      <header className="match-card__head">
        <Avatar src={user.photo} name={user.name} size="md" />
        <div className="match-card__who">
          <h3>
            <button type="button" className="link-button" onClick={() => onOpenProfile(user.id)}>
              {user.name}
            </button>
          </h3>
          <span className="match-card__meta">
            <MapPin aria-hidden="true" />
            {user.location}
          </span>
        </div>
        <div className="match-score" aria-label={`Match score ${score}`}>
          <span className="match-score__value">{score}</span>
          <span className="label">{score === 1 ? "skill" : "skills"} line up</span>
        </div>
      </header>

      <div className="match-card__rating">
        <div className="match-card__badges">
          <RatingStars average={rating.average} count={rating.count} />
          {user.premium && <StatusBadge status="premium" />}
          <BadgeList ids={badges} />
        </div>
        <button
          type="button"
          className="btn btn--text btn--icon"
          onClick={() => onReport(user)}
          aria-label={`Report ${user.name}`}
          title="Report user"
        >
          <Flag aria-hidden="true" />
        </button>
      </div>

      <SwapSkills theyTeachMe={theyTeachMe} iTeachThem={iTeachThem} skills={skills} partner={user} />

      <footer className="match-card__foot">
        {requestStatus && requestStatus !== "rejected" ? (
          <StatusBadge status={requestStatus} />
        ) : (
          requestStatus === "rejected" && <span className="label">Last request declined</span>
        )}
        <div className="match-card__actions">
          <button type="button" className="btn btn--text" onClick={() => onOpenProfile(user.id)}>
            Profile
            <ArrowRight aria-hidden="true" />
          </button>
          {canRequest && (
            <button type="button" className="btn btn--secondary" onClick={() => onRequest(user.id)}>
              <Send aria-hidden="true" />
              Request swap
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

export default MatchCard;
