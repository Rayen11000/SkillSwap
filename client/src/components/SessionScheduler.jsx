import { useState } from "react";
import ChoiceChips from "./ChoiceChips.jsx";
import Avatar from "./Avatar.jsx";
import { validateSession } from "../utils/exchangeUtils.js";

// Feature 4: pick a date, time and format for an accepted request, or change an upcoming session.
// session: the one being changed, or undefined for a new one. onSchedule may return a promise.
function SessionScheduler({ request, partner, iTeach, iLearn, todayISO, session, onSchedule, onCancel }) {
  const isEdit = Boolean(session);
  const [draft, setDraft] = useState({
    date: session ? session.date : "",
    time: session ? session.time : "18:00",
    format: session ? session.format : "online",
    link: (session && session.link) || "",
    location: (session && session.location) || "",
    reason: "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  function update(field, value) {
    setDraft({ ...draft, [field]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateSession(draft, todayISO);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    await onSchedule({
      ...(isEdit ? { reason: draft.reason.trim() } : { requestId: request.id }),
      date: draft.date,
      time: draft.time,
      format: draft.format,
      link: draft.format === "online" ? draft.link.trim() : null,
      location: draft.format === "in-person" ? draft.location.trim() : null,
    });
    setSaving(false);
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate aria-labelledby="schedule-title">
      <div className="form__intro">
        <h2 id="schedule-title">{isEdit ? "Change this session" : "Schedule a session"}</h2>
        <div className="person-line">
          <Avatar src={partner.photo} name={partner.name} size="md" />
          <p>
            With <strong>{partner.name}</strong>.{" "}
            {request.type === "practice"
              ? `Practise ${iLearn.name} together.`
              : `You teach ${iTeach.name}, you learn ${iLearn.name}.`}
          </p>
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor="session-date">Date</label>
          <input
            id="session-date"
            type="date"
            className="input"
            min={todayISO}
            value={draft.date}
            aria-invalid={errors.date ? "true" : undefined}
            onChange={(e) => update("date", e.target.value)}
          />
          {errors.date && <p className="field__error">{errors.date}</p>}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="session-time">Time</label>
          <input
            id="session-time"
            type="time"
            className="input"
            step="900"
            value={draft.time}
            aria-invalid={errors.time ? "true" : undefined}
            onChange={(e) => update("time", e.target.value)}
          />
          {errors.time && <p className="field__error">{errors.time}</p>}
        </div>
      </div>

      <ChoiceChips
        name="format"
        legend="Format"
        options={[
          { value: "online", label: "Online" },
          { value: "in-person", label: "In person" },
        ]}
        value={draft.format}
        onChange={(v) => update("format", v)}
      />

      {draft.format === "online" ? (
        <div className="field">
          <label className="field__label" htmlFor="session-link">Your own meeting link (optional)</label>
          <input
            id="session-link"
            type="url"
            className="input"
            placeholder="https://"
            value={draft.link}
            aria-invalid={errors.link ? "true" : undefined}
            onChange={(e) => update("link", e.target.value)}
          />
          {errors.link ? (
            <p className="field__error">{errors.link}</p>
          ) : (
            <span className="field__hint">Leave it empty and we create a Jitsi Meet room. The first person in may have to sign in there.</span>
          )}
        </div>
      ) : (
        <div className="field">
          <label className="field__label" htmlFor="session-location">Where you'll meet</label>
          <input
            id="session-location"
            className="input"
            placeholder="Café, library or address"
            value={draft.location}
            aria-invalid={errors.location ? "true" : undefined}
            onChange={(e) => update("location", e.target.value)}
          />
          {errors.location && <p className="field__error">{errors.location}</p>}
        </div>
      )}

      {isEdit && (
        <div className="field">
          <label className="field__label" htmlFor="session-reason">Reason (optional)</label>
          <input id="session-reason" className="input" maxLength={200} value={draft.reason} onChange={(e) => update("reason", e.target.value)} />
          <span className="field__hint">{partner.name.split(" ")[0]} sees it in the notification.</span>
        </div>
      )}

      <div className="form__actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {isEdit ? "Save changes" : "Confirm session"}
        </button>
      </div>
    </form>
  );
}

export default SessionScheduler;
