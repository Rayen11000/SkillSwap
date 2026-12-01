import { Lock } from "lucide-react";

// Shown in place of something that's part of Premium. The server enforces the lock; this only explains it.
function UpgradePrompt({ title, text, onUpgrade }) {
  return (
    <div className="card upgrade">
      <Lock className="upgrade__icon" aria-hidden="true" />
      <div className="upgrade__text">
        <h2 className="upgrade__title">{title}</h2>
        <p className="muted">{text}</p>
      </div>
      <button type="button" className="btn btn--primary" onClick={onUpgrade}>
        See Premium
      </button>
    </div>
  );
}

export default UpgradePrompt;
