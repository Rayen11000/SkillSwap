import { ArrowRight, MapPin, Send } from "lucide-react";
import Avatar from "./Avatar.jsx";
import BadgeList from "./BadgeList.jsx";
import RatingStars from "./RatingStars.jsx";
import SkillChip from "./SkillChip.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { getSkillsFromEntries } from "../utils/userUtils.js";
import { canRequestExchange, getLatestRequestBetween } from "../utils/exchangeUtils.js";

// People found by skill. Requesting is only offered where the swap works both ways.
// items: [{ user, skillIds, theyTeachMe, iTeachThem, rating }]
function SearchResults({ items, more, skills, badges, requests, currentUserId, onOpenProfile, onRequest }) {
  return (
    <div className="card card--flush">
      <ul className="rows" aria-label="Search results">
        {items.map(({ user, skillIds, theyTeachMe, rating }) => {
          const latest = getLatestRequestBetween(requests, currentUserId, user.id);
          const worksBothWays = theyTeachMe.length > 0;
          return (
            <li key={user.id} className="row admin-row">
              <div className="admin-row__main">
                <Avatar src={user.photo} name={user.name} size="md" />
                <div className="admin-row__text">
                  <div className="request-row__title">
                    <button type="button" className="link-button" onClick={() => onOpenProfile(user.id)}>
                      {user.name}
                    </button>
                    {user.premium && <StatusBadge status="premium" />}
                    {latest && latest.status !== "rejected" && <StatusBadge status={latest.status} />}
                  </div>
                  <RatingStars average={rating.average} count={rating.count} />
                  {user.location && (
                    <span className="match-card__meta">
                      <MapPin aria-hidden="true" />
                      {user.location}
                    </span>
                  )}
                  <div className="chips">
                    {getSkillsFromEntries(skills, user.skillsToTeach.filter((e) => skillIds.includes(e.skillId))).map((skill) => (
                      <SkillChip key={skill.id} skill={skill} />
                    ))}
                  </div>
                  <BadgeList ids={badges[user.id]} />
                  {!worksBothWays && <span className="label">You don't teach anything they want to learn yet, or the other way round.</span>}
                </div>
              </div>
              <div className="admin-row__actions">
                <button type="button" className="btn btn--text" onClick={() => onOpenProfile(user.id)}>
                  Profile
                  <ArrowRight aria-hidden="true" />
                </button>
                {worksBothWays && canRequestExchange(requests, currentUserId, user.id) && (
                  <button type="button" className="btn btn--secondary" onClick={() => onRequest(user.id)}>
                    <Send aria-hidden="true" />
                    Request swap
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {more && <p className="empty rows__empty">Only the first 50 are shown. Search more precisely to see others.</p>}
    </div>
  );
}

export default SearchResults;
