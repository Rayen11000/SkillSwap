import { Check, X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import SwapSkills from "./SwapSkills.jsx";
import StatusBadge from "./StatusBadge.jsx";

// Premium: people who liked you, with Like back / Pass.
// cards: [{ user, theyTeachMe, iTeachThem, rating }]
function LikesList({ cards, skills, disabled, onSwipe, onOpenProfile }) {
  if (cards.length === 0) return <p className="empty rows__empty">Nobody new yet. People who like you show up here.</p>;

  return (
    <ul className="rows" aria-label="People who liked you">
      {cards.map((card) => (
        <li key={card.user.id} className="row admin-row">
          <div className="admin-row__main">
            <Avatar src={card.user.photo} name={card.user.name} size="md" />
            <div className="admin-row__text">
              <div className="request-row__title">
                <button type="button" className="link-button" onClick={() => onOpenProfile(card.user.id)}>
                  {card.user.name}
                </button>
                {card.user.premium && <StatusBadge status="premium" />}
              </div>
              <SwapSkills theyTeachMe={card.theyTeachMe} iTeachThem={card.iTeachThem} skills={skills} partner={card.user} />
            </div>
          </div>
          <div className="admin-row__actions">
            <button type="button" className="btn btn--secondary" disabled={disabled} onClick={() => onSwipe(card, false)}>
              <X aria-hidden="true" />
              Pass
            </button>
            <button type="button" className="btn btn--secondary" disabled={disabled} onClick={() => onSwipe(card, true)}>
              <Check aria-hidden="true" />
              Like back
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default LikesList;
