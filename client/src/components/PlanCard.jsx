import { Rocket } from "lucide-react";
import ConfirmButton from "./ConfirmButton.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatDate } from "../utils/userUtils.js";

// Settings: your plan, what's left today, cancel / keep Premium, and the weekly boost.
function PlanCard({ plan, onUpgrade, onCancel, onResume, onBoost }) {
  const { premium, premiumUntil, cancelled, renews, boost } = plan;

  return (
    <section className="card section-card" aria-labelledby="plan-title">
      <div className="section-card__head">
        <h2 id="plan-title">Your plan</h2>
        <StatusBadge status={premium ? "premium" : "free"} />
      </div>

      {premium ? (
        <>
          <p className="plan__text">
            {renews ? `Renews on ${formatDate(premiumUntil)}.` : `Premium until ${formatDate(premiumUntil)}.`}
            {cancelled && " Cancelled: after that you're back on the free plan."}
          </p>
          <div className="plan__boost">
            <div>
              <h3>Weekly boost</h3>
              <p className="muted">
                {boost.activeUntil
                  ? "Active: you appear first in other people's decks for a day."
                  : boost.nextAt
                    ? `Used. The next one is ready on ${formatDate(boost.nextAt)}.`
                    : "Appear first in other people's decks for a day."}
              </p>
            </div>
            <button type="button" className="btn btn--secondary" disabled={Boolean(boost.nextAt)} onClick={onBoost}>
              <Rocket aria-hidden="true" />
              {boost.activeUntil ? "Boosted" : "Boost me"}
            </button>
          </div>
          <div className="btn-row">
            {cancelled ? (
              <button type="button" className="btn btn--secondary" onClick={onResume}>
                Keep Premium
              </button>
            ) : (
              <ConfirmButton
                label="Cancel Premium"
                question={`Cancel Premium? You keep it until ${formatDate(premiumUntil)}.`}
                confirmLabel="Cancel Premium"
                onConfirm={onCancel}
              />
            )}
          </div>
        </>
      ) : (
        <>
          <p className="plan__text">
            Left today: {plan.swipesLeft} of {plan.limits.swipes} swipes and {plan.requestsLeft} of {plan.limits.requests} swap
            requests.
          </p>
          <div className="btn-row">
            <button type="button" className="btn btn--primary" onClick={onUpgrade}>
              See Premium
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default PlanCard;
