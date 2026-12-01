import { useState } from "react";

// A button that asks before acting. With `reasonLabel` it also asks for an optional reason.
// onConfirm(reason) may return a promise; the buttons stay disabled until it settles.
function ConfirmButton({ label, question, confirmLabel, reasonLabel, reasonMax = 300, variant = "secondary", onConfirm }) {
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    setBusy(true);
    await onConfirm(reason.trim());
    setBusy(false);
    setAsking(false);
    setReason("");
  }

  if (!asking) {
    return (
      <button type="button" className={`btn btn--${variant}`} onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }

  return (
    <div className="confirm-inline" role="group" aria-label={question}>
      <p className="confirm-inline__question">{question}</p>
      {reasonLabel && (
        <label className="field">
          <span className="field__label">{reasonLabel}</span>
          <input className="input" value={reason} maxLength={reasonMax} onChange={(e) => setReason(e.target.value)} />
        </label>
      )}
      <div className="btn-row">
        <button type="button" className="btn btn--secondary" disabled={busy} onClick={() => setAsking(false)}>
          Back
        </button>
        <button type="button" className="btn btn--danger" disabled={busy} onClick={handleConfirm}>
          {busy ? "Please wait…" : confirmLabel}
        </button>
      </div>
    </div>
  );
}

export default ConfirmButton;
