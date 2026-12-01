import { useState } from "react";
import { Mail } from "lucide-react";

// Asks to confirm the email address. Until then you can browse, but not swipe, send requests or message.
// onResend returns a promise.
function VerifyBanner({ email, onResend }) {
  const [busy, setBusy] = useState(false);

  async function handleResend() {
    setBusy(true);
    await onResend();
    setBusy(false);
  }

  return (
    <div className="verify" role="status">
      <div className="wrap verify__inner">
        <Mail aria-hidden="true" />
        <p className="verify__text">
          Confirm your email to swipe, send requests and chat. We sent a link to <strong>{email}</strong>.
        </p>
        <button type="button" className="btn btn--secondary" disabled={busy} onClick={handleResend}>
          {busy ? "Sending…" : "Send again"}
        </button>
      </div>
    </div>
  );
}

export default VerifyBanner;
