import { useState } from "react";
import StarInput from "./StarInput.jsx";
import { validateReview } from "../utils/exchangeUtils.js";

// Feature 5: rate a partner 1–5 stars and leave a short review after a session.
function ReviewForm({ sessionId, partnerName, onSubmit, onCancel }) {
  const [draft, setDraft] = useState({ rating: 0, comment: "" });
  const [errors, setErrors] = useState({});
  const firstName = partnerName.split(" ")[0];

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateReview(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({ rating: draft.rating, comment: draft.comment.trim() });
  }

  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate aria-label={`Review ${partnerName}`}>
      <StarInput
        name={`rating-${sessionId}`}
        value={draft.rating}
        onChange={(n) => setDraft({ ...draft, rating: n })}
        error={errors.rating}
      />
      <div className="field">
        <label className="field__label" htmlFor={`comment-${sessionId}`}>
          How was learning with {firstName}?
        </label>
        <textarea
          id={`comment-${sessionId}`}
          className="input"
          value={draft.comment}
          aria-invalid={errors.comment ? "true" : undefined}
          onChange={(e) => setDraft({ ...draft, comment: e.target.value })}
        />
        {errors.comment ? (
          <p className="field__error">{errors.comment}</p>
        ) : (
          <span className="field__hint">{draft.comment.length} / 280 characters. Shown on {firstName}'s profile.</span>
        )}
      </div>
      <div className="form__actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary">
          Post review
        </button>
      </div>
    </form>
  );
}

export default ReviewForm;
