import { ArrowRight, Flag, MapPin, Users } from "lucide-react";
import Avatar from "./Avatar.jsx";
import RatingStars from "./RatingStars.jsx";
import BadgeList from "./BadgeList.jsx";
import StatusBadge from "./StatusBadge.jsx";
import PracticeSkills from "./PracticeSkills.jsx";

// One practice partner: someone learning the same skill in the same language.
// requestStatus: the latest practice request between you, or null.
function PracticeCard({ partner, skills, badges, requestStatus, onOpenProfile, onRequest, onReport }) {
  const { user, rating } = partner;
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
          {user.location && (
            <span className="match-card__meta">
              <MapPin aria-hidden="true" />
              {user.location}
            </span>
          )}
        </div>
        <StatusBadge status="practice" />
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

      <PracticeSkills shared={partner.skills} skills={skills} partnerName={user.name.split(" ")[0]} />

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
            <button type="button" className="btn btn--secondary" onClick={() => onRequest(user.id, "practice")}>
              <Users aria-hidden="true" />
              Request practice
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

export default PracticeCard;
