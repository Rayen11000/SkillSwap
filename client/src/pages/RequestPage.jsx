import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Avatar from "../components/Avatar.jsx";
import RatingStars from "../components/RatingStars.jsx";
import ChoiceChips from "../components/ChoiceChips.jsx";
import { getSkillsByIds, getAverageRating } from "../utils/userUtils.js";
import { calculateMatchScore } from "../utils/matchUtils.js";
import { validateRequest } from "../utils/exchangeUtils.js";

// Feature 3: compose an exchange request to one partner. Only skills that line up can be picked.
function RequestPage({ currentUser, partner, skills, reviews, onSend, onCancel }) {
  const { theyTeachMe, iTeachThem } = calculateMatchScore(currentUser, partner);
  const [draft, setDraft] = useState({
    skillOffered: iTeachThem.length === 1 ? iTeachThem[0] : "",
    skillWanted: theyTeachMe.length === 1 ? theyTeachMe[0] : "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [confirming, setConfirming] = useState(false);

  const firstName = partner.name.split(" ")[0];
  const rating = getAverageRating(reviews, partner.id);
  const toOptions = (ids) => getSkillsByIds(skills, ids).map((s) => ({ value: s.id, label: s.name }));
  const skillName = (id) => (skills.find((s) => s.id === id) || {}).name;
  const canSwap = iTeachThem.length > 0 && theyTeachMe.length > 0;

  // Step 1: validate, then show the confirmation summary. Step 2: confirm sends the request.
  function handleSubmit(event) {
    event.preventDefault();
    if (confirming) {
      onSend({ toUserId: partner.id, ...draft, message: draft.message.trim() });
      return;
    }
    const found = validateRequest(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setConfirming(true);
  }

  return (
    <main className="page">
      <div className="wrap narrow">
        <button type="button" className="btn btn--text page__back" onClick={onCancel}>
          <ArrowLeft aria-hidden="true" />
          Back
        </button>

        <form className="card form" onSubmit={handleSubmit} noValidate aria-labelledby="request-title">
          <div className="form__intro">
            <h1 id="request-title" className="form__title">Request a swap with {firstName}</h1>
            <div className="person-line">
              <Avatar src={partner.photo} name={partner.name} size="md" />
              <div>
                <strong>{partner.name}</strong>
                <RatingStars average={rating.average} count={rating.count} />
              </div>
            </div>
          </div>

          {!canSwap ? (
            <p className="empty">Your skills don't line up with {firstName}'s right now, so a swap isn't possible.</p>
          ) : confirming ? (
            <div className="confirm" role="region" aria-live="polite" aria-label="Check your request">
              <p className="confirm__lead">Check your request before sending it to {firstName}.</p>
              <dl className="confirm__list">
                <div>
                  <dt>You'll teach</dt>
                  <dd>{skillName(draft.skillOffered)}</dd>
                </div>
                <div>
                  <dt>{firstName} teaches you</dt>
                  <dd>{skillName(draft.skillWanted)}</dd>
                </div>
                <div>
                  <dt>Message</dt>
                  <dd>{draft.message.trim() || <span className="empty">No message</span>}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <>
              <ChoiceChips
                name="skillOffered"
                legend={`You'll teach ${firstName}`}
                options={toOptions(iTeachThem)}
                value={draft.skillOffered}
                onChange={(v) => setDraft({ ...draft, skillOffered: v })}
                error={errors.skillOffered}
              />
              <ChoiceChips
                name="skillWanted"
                legend={`${firstName} teaches you`}
                options={toOptions(theyTeachMe)}
                value={draft.skillWanted}
                onChange={(v) => setDraft({ ...draft, skillWanted: v })}
                variant="learn"
                error={errors.skillWanted}
              />
              <div className="field">
                <label className="field__label" htmlFor="message">Message</label>
                <textarea
                  id="message"
                  className="input"
                  value={draft.message}
                  placeholder={`Say hello and suggest how you'd like to start.`}
                  aria-invalid={errors.message ? "true" : undefined}
                  onChange={(e) => setDraft({ ...draft, message: e.target.value })}
                />
                {errors.message ? (
                  <p className="field__error">{errors.message}</p>
                ) : (
                  <span className="field__hint">{draft.message.length} / 300 characters</span>
                )}
              </div>
            </>
          )}

          <div className="form__actions">
            {confirming ? (
              <button type="button" className="btn btn--secondary" onClick={() => setConfirming(false)}>
                Edit
              </button>
            ) : (
              <button type="button" className="btn btn--secondary" onClick={onCancel}>
                Cancel
              </button>
            )}
            {canSwap && (
              <button type="submit" className="btn btn--primary">
                {confirming ? "Confirm and send" : "Send request"}
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

export default RequestPage;
