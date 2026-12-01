import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Avatar from "../components/Avatar.jsx";
import ChoiceChips from "../components/ChoiceChips.jsx";
import { validateReport } from "../utils/exchangeUtils.js";

// Report a user to the admins: a reason and a description.
// user: { id, name, photo }. onSend resolves to true when the report was sent.
function ReportPage({ user, reasons, onSend, onCancel }) {
  const [draft, setDraft] = useState({ reason: "", description: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateReport(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSending(true);
    const sent = await onSend({ userId: user.id, reason: draft.reason, description: draft.description.trim() });
    if (!sent) setSending(false);
  }

  return (
    <main className="page">
      <div className="wrap narrow">
        <button type="button" className="btn btn--text page__back" onClick={onCancel}>
          <ArrowLeft aria-hidden="true" />
          Back
        </button>

        <form className="card form" onSubmit={handleSubmit} noValidate aria-labelledby="report-title">
          <div className="form__intro">
            <h1 id="report-title" className="form__title">Report {user.name}</h1>
            <div className="person-line">
              <Avatar src={user.photo} name={user.name} size="md" />
              <p className="muted">Only admins see your report. {user.name.split(" ")[0]} won't know who sent it.</p>
            </div>
          </div>

          <ChoiceChips
            name="report-reason"
            legend="What's wrong?"
            options={reasons}
            value={draft.reason}
            onChange={(reason) => setDraft({ ...draft, reason })}
            error={errors.reason}
          />

          <div className="field">
            <label className="field__label" htmlFor="report-description">What happened?</label>
            <textarea
              id="report-description"
              className="input"
              value={draft.description}
              aria-invalid={errors.description ? "true" : undefined}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
            {errors.description ? (
              <p className="field__error">{errors.description}</p>
            ) : (
              <span className="field__hint">{draft.description.length} / 1000 characters</span>
            )}
          </div>

          <div className="form__actions">
            <button type="button" className="btn btn--secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={sending}>
              {sending ? "Sending…" : "Send report"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default ReportPage;
