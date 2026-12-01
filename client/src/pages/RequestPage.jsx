import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Avatar from "../components/Avatar.jsx";
import RatingStars from "../components/RatingStars.jsx";
import ChoiceChips from "../components/ChoiceChips.jsx";
import { getSkillsByIds, getAverageRating } from "../utils/userUtils.js";
import { calculateMatchScore } from "../utils/matchUtils.js";
import { validateRequest } from "../utils/exchangeUtils.js";

// Feature 3: compose an exchange request to one partner. Only skills that line up can be picked.
// type "swap": pick what you teach and what you learn. type "practice": pick one skill you're both learning.
// practiceSkills: [{ skillId, language, myLevel, theirLevel }] shared with this partner.
function RequestPage({ currentUser, partner, type, plan, practiceSkills, skills, reviews, onSend, onUpgrade, onCancel }) {
  const { theyTeachMe, iTeachThem } = calculateMatchScore(currentUser, partner);
  const isPractice = type === "practice";
  // In a practice both sides are the same skill.
  const offerIds = isPractice ? practiceSkills.map((s) => s.skillId) : iTeachThem;
  const wantIds = isPractice ? offerIds : theyTeachMe;
  const [draft, setDraft] = useState({
    skillOffered: offerIds.length === 1 ? offerIds[0] : "",
    skillWanted: wantIds.length === 1 ? wantIds[0] : "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [confirming, setConfirming] = useState(false);

  const firstName = partner.name.split(" ")[0];
  const rating = getAverageRating(reviews, partner.id);
  const toOptions = (ids) => getSkillsByIds(skills, ids).map((s) => ({ value: s.id, label: s.name }));
  const skillName = (id) => (skills.find((s) => s.id === id) || {}).name;
  const requestsLeft = isPractice ? null : plan.requestsLeft; // null: no limit
  const canSend = requestsLeft !== 0 && offerIds.length > 0 && wantIds.length > 0;

  // Step 1: validate, then show the confirmation summary. Step 2: confirm sends the request.
  function handleSubmit(event) {
    event.preventDefault();
    if (confirming) {
      onSend({ toUserId: partner.id, type, ...draft, message: draft.message.trim() });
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
            <h1 id="request-title" className="form__title">{isPractice ? `Practise with ${firstName}` : `Request a swap with ${firstName}`}</h1>
            <div className="person-line">
              <Avatar src={partner.photo} name={partner.name} size="md" />
              <div>
                <strong>{partner.name}</strong>
                <RatingStars average={rating.average} count={rating.count} />
              </div>
            </div>
          </div>

          {requestsLeft === 0 ? (
            <div className="confirm">
              <p className="confirm__lead">You've sent your {plan.limits.requests} swap requests for today. Premium has no limit.</p>
              <div className="btn-row">
                <button type="button" className="btn btn--primary" onClick={onUpgrade}>
                  See Premium
                </button>
              </div>
            </div>
          ) : !canSend ? (
            <p className="empty">
              {isPractice
                ? `You and ${firstName} aren't learning the same skill in the same language at a similar level right now.`
                : `Your skills don't line up with ${firstName}'s right now, so a swap isn't possible.`}
            </p>
          ) : confirming ? (
            <div className="confirm" role="region" aria-live="polite" aria-label="Check your request">
              <p className="confirm__lead">Check your request before sending it to {firstName}.</p>
              <dl className="confirm__list">
                {!isPractice && (
                  <div>
                    <dt>You'll teach</dt>
                    <dd>{skillName(draft.skillOffered)}</dd>
                  </div>
                )}
                <div>
                  <dt>{isPractice ? "You'll practise together" : `${firstName} teaches you`}</dt>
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
              {!isPractice && (
                <ChoiceChips
                  name="skillOffered"
                  legend={`You'll teach ${firstName}`}
                  options={toOptions(offerIds)}
                  value={draft.skillOffered}
                  onChange={(v) => setDraft({ ...draft, skillOffered: v })}
                  error={errors.skillOffered}
                />
              )}
              <ChoiceChips
                name="skillWanted"
                legend={isPractice ? "You'll practise together" : `${firstName} teaches you`}
                options={toOptions(wantIds)}
                value={draft.skillWanted}
                onChange={(v) => setDraft({ ...draft, skillWanted: v, ...(isPractice ? { skillOffered: v } : {}) })}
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

          {canSend && requestsLeft !== null && (
            <p className="field__hint">{requestsLeft} of {plan.limits.requests} swap requests left today.</p>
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
            {canSend && (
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
