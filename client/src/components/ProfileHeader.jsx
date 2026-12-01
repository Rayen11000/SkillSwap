import { MapPin, CalendarDays } from "lucide-react";
import Avatar from "./Avatar.jsx";
import RatingStars from "./RatingStars.jsx";
import BadgeList from "./BadgeList.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatDate } from "../utils/userUtils.js";

// Summary card at the top/left of a profile: photo, name, location, rating, counts.
// `children` are the action buttons (Edit profile on your own, Request swap on others).
function ProfileHeader({ user, rating, badges, teachCount, learnCount, children }) {
  return (
    <section className="card profile-header" aria-label="Profile summary">
      <Avatar src={user.photo} name={user.name} size="lg" />

      <div className="profile-header__id">
        <h1 className="profile-header__name">{user.name}</h1>
        {user.premium && <StatusBadge status="premium" />}
        <RatingStars average={rating.average} count={rating.count} />
        <BadgeList ids={badges} />
        <ul className="profile-header__meta">
          <li>
            <MapPin aria-hidden="true" />
            {user.location || "Location not set"}
          </li>
          <li>
            <CalendarDays aria-hidden="true" />
            Member since {formatDate(user.joinedAt)}
          </li>
        </ul>
      </div>

      <div className="profile-header__stats">
        <div className="stat">
          <span className="stat__value">{teachCount}</span>
          <span className="label">Can teach</span>
        </div>
        <div className="stat">
          <span className="stat__value">{learnCount}</span>
          <span className="label">Wants to learn</span>
        </div>
      </div>

      {children && <div className="btn-row">{children}</div>}
    </section>
  );
}

export default ProfileHeader;
