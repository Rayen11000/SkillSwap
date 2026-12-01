import { useState } from "react";
import { motion } from "framer-motion";
import { Flag, MapPin } from "lucide-react";
import Avatar from "./Avatar.jsx";
import RatingStars from "./RatingStars.jsx";
import BadgeList from "./BadgeList.jsx";
import StatusBadge from "./StatusBadge.jsx";
import SwapSkills from "./SwapSkills.jsx";

// How far (px) or how fast (px/s) a card must be dragged to count as a swipe.
const SWIPE_DISTANCE = 110;
const SWIPE_SPEED = 600;

// Where a card goes when it leaves: right for a like, left for a pass.
const variants = {
  waiting: { scale: 0.97, opacity: 0, x: 0 },
  shown: { scale: 1, opacity: 1, x: 0, rotate: 0 },
  gone: (direction) => ({
    x: direction === "right" ? 420 : -420,
    rotate: direction === "right" ? 12 : -12,
    opacity: 0,
    transition: { duration: 0.22 },
  }),
};

// One person in the swipe deck. Drag it right to like, left to pass.
// direction: where the previous card left, so it keeps flying that way while this one appears.
function SwipeCard({ card, skills, badges, direction, disabled, onSwipe, onOpenProfile, onReport }) {
  const [offset, setOffset] = useState(0);
  const { user, rating, theyTeachMe, iTeachThem } = card;

  function handleDragEnd(event, info) {
    setOffset(0);
    const far = Math.abs(info.offset.x) > SWIPE_DISTANCE;
    // A fast flick counts only in the direction the card actually moved.
    const fast = Math.abs(info.velocity.x) > SWIPE_SPEED && info.velocity.x * info.offset.x > 0;
    if (far || fast) onSwipe(info.offset.x > 0);
  }

  return (
    <motion.article
      className="card swipe-card"
      aria-label={user.name}
      custom={direction}
      variants={variants}
      initial="waiting"
      animate="shown"
      exit="gone"
      transition={{ duration: 0.2 }}
      drag={disabled ? false : "x"}
      dragSnapToOrigin
      dragElastic={0.9}
      style={{ touchAction: "pan-y" }}
      whileDrag={{ cursor: "grabbing" }}
      onDrag={(event, info) => setOffset(info.offset.x)}
      onDragEnd={handleDragEnd}
    >
      {offset > 30 && <span className="swipe-card__stamp swipe-card__stamp--like">Like</span>}
      {offset < -30 && <span className="swipe-card__stamp swipe-card__stamp--pass">Pass</span>}

      <div className="swipe-card__top">
        <Avatar src={user.photo} name={user.name} size="xl" />
        <div className="swipe-card__who">
          <h2 className="swipe-card__name">
            <button type="button" className="link-button" onClick={() => onOpenProfile(user.id)}>
              {user.name}
            </button>
          </h2>
          {user.premium && <StatusBadge status="premium" />}
          <RatingStars average={rating.average} count={rating.count} />
          <BadgeList ids={badges} />
          {user.location && (
            <span className="match-card__meta">
              <MapPin aria-hidden="true" />
              {user.location}
            </span>
          )}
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
    </motion.article>
  );
}

export default SwipeCard;
