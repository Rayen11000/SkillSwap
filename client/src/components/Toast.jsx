import { useEffect } from "react";
import { Check, CircleAlert, X } from "lucide-react";

// Confirmation message pinned to the bottom of the screen. Hides itself after 4 seconds.
// notice: { id, text, tone: "success" | "error" } | null
function Toast({ notice, onDismiss }) {
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
    // Only restart the timer when a new notice arrives (onDismiss changes every App render).
  }, [notice]);

  if (!notice) return null;

  return (
    <div className={notice.tone === "error" ? "toast toast--error" : "toast"} role={notice.tone === "error" ? "alert" : "status"}>
      {notice.tone === "error" ? <CircleAlert aria-hidden="true" /> : <Check aria-hidden="true" />}
      <span>{notice.text}</span>
      <button type="button" className="toast__close" onClick={onDismiss} aria-label="Dismiss">
        <X aria-hidden="true" />
      </button>
    </div>
  );
}

export default Toast;
