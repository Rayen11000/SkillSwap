import { useState } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Asks for a password reset link. The answer is the same whether or not the account exists.
// onForgot(email) rejects with a message when something fails.
function ForgotPasswordForm({ startEmail, onForgot, onBack }) {
  const [email, setEmail] = useState(startEmail);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) return setError("Enter the email you signed up with.");
    setSending(true);
    setError("");
    try {
      await onForgot(email.trim());
      setSent(true);
    } catch (problem) {
      setError(problem.message);
    }
    setSending(false);
  }

  return (
    <>
      {sent ? (
        <p className="auth__done" role="status">
          If there's an account for {email.trim()}, a link is on its way. It works for 1 hour. Check your spam folder too.
        </p>
      ) : (
        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="forgot-email">Email</label>
            <input
              id="forgot-email"
              className="input"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              aria-invalid={error ? "true" : undefined}
              onChange={(e) => setEmail(e.target.value)}
            />
            {error && <p className="field__error" role="alert">{error}</p>}
          </div>
          <button type="submit" className="btn btn--primary btn--lg" disabled={sending}>
            {sending ? "Please wait…" : "Send reset link"}
          </button>
        </form>
      )}
      <p className="auth__switch">
        <button type="button" className="auth__link" onClick={onBack}>
          Back to log in
        </button>
      </p>
    </>
  );
}

export default ForgotPasswordForm;
