import { useState } from "react";
import { validatePassword } from "../utils/userUtils.js";

// Opened from the link in a reset email: choose a new password.
// onReset(password) rejects with a message when it fails.
function ResetPasswordPage({ onReset, onCancel }) {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = validatePassword(password);
    if (problem) return setErrors({ password: problem });
    if (again !== password) return setErrors({ again: "The passwords aren't the same." });
    setErrors({});
    setSaving(true);
    try {
      await onReset(password);
    } catch (error) {
      setErrors({ form: error.message });
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <div className="wrap narrow">
        <form className="card form" onSubmit={handleSubmit} noValidate aria-labelledby="reset-title">
          <div className="form__intro">
            <h1 id="reset-title" className="form__title">Choose a new password</h1>
            <p className="muted">You'll be logged out on every device.</p>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="reset-password">New password</label>
            <input id="reset-password" className="input" type="password" autoComplete="new-password" value={password} aria-invalid={errors.password ? "true" : undefined} onChange={(e) => setPassword(e.target.value)} />
            {errors.password ? <p className="field__error">{errors.password}</p> : <span className="field__hint">At least 8 characters.</span>}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="reset-again">New password again</label>
            <input id="reset-again" className="input" type="password" autoComplete="new-password" value={again} aria-invalid={errors.again ? "true" : undefined} onChange={(e) => setAgain(e.target.value)} />
            {errors.again && <p className="field__error">{errors.again}</p>}
          </div>
          {errors.form && <p className="auth__error" role="alert">{errors.form}</p>}
          <div className="form__actions">
            <button type="button" className="btn btn--secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? "Please wait…" : "Save password"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default ResetPasswordPage;
