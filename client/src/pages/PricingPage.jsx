import { useState } from "react";
import { ArrowLeft, Check, Minus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import { formatDate } from "../utils/userUtils.js";

// Free and Premium side by side, with the way to upgrade that the server offers.
// onUpgrade / onDemoUpgrade return promises.
function PricingPage({ plan, onCheckout, onDemoUpgrade, onOpenSettings, onBack }) {
  const [busy, setBusy] = useState(false);
  const { limits, premium, billing, price } = plan;

  const rows = [
    { label: "Profile, matching, reviews", free: "Yes", premium: "Yes" },
    { label: "Reporting and blocking", free: "Yes", premium: "Yes" },
    { label: "Swipes", free: `${limits.swipes} a day`, premium: "Unlimited" },
    { label: "Swap requests", free: `${limits.requests} a day`, premium: "Unlimited" },
    { label: "Filter by category", free: "Yes", premium: "Yes" },
    { label: "Filter by language, level, location", free: null, premium: "Yes" },
    { label: "Practice partners", free: null, premium: "Yes", hint: "Anyone can accept a practice request." },
    { label: "See who liked you", free: null, premium: "Yes" },
    { label: "Undo your last swipe", free: `${limits.undos} a day`, premium: "Unlimited" },
    { label: "See who you passed on", free: null, premium: "Yes", hint: "Like them after all, or put them back in your deck." },
    { label: "Boost", free: null, premium: "Once a week" },
    { label: "Premium badge", free: null, premium: "Yes" },
  ];

  async function run(action) {
    setBusy(true);
    await action();
    setBusy(false);
  }

  function renderValue(value) {
    if (value === null) return <><Minus aria-hidden="true" /><span className="visually-hidden">Not included</span></>;
    if (value === "Yes") return <><Check aria-hidden="true" /><span className="visually-hidden">Included</span></>;
    return value;
  }

  return (
    <main className="page">
      <div className="wrap narrow stack">
        <div>
          <button type="button" className="btn btn--text page__back" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            Back
          </button>
          <PageHeader title="Free or Premium" description="Swapping skills is free. Premium takes the limits off." />
        </div>

        <div className="card card--flush">
          <table className="pricing">
            <thead>
              <tr>
                <th scope="col"><span className="visually-hidden">Feature</span></th>
                <th scope="col">
                  Free
                  <span className="pricing__price">€0</span>
                </th>
                <th scope="col">
                  Premium
                  <span className="pricing__price">{price} a month</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">
                    {row.label}
                    {row.hint && <span className="field__hint pricing__hint">{row.hint}</span>}
                  </th>
                  <td>{renderValue(row.free)}</td>
                  <td>{renderValue(row.premium)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="card section-card" aria-label="Upgrade">
          {premium ? (
            <>
              <p className="plan__text">You have Premium until {formatDate(plan.premiumUntil)}.</p>
              <div className="btn-row">
                <button type="button" className="btn btn--secondary" onClick={onOpenSettings}>
                  Manage your plan
                </button>
              </div>
            </>
          ) : billing === "stripe" ? (
            <>
              <p className="plan__text">You pay on Stripe's secure page. Test mode: no real money is charged.</p>
              <div className="btn-row">
                <button type="button" className="btn btn--primary" disabled={busy} onClick={() => run(onCheckout)}>
                  {busy ? "Please wait…" : `Upgrade for ${price} a month`}
                </button>
              </div>
            </>
          ) : billing === "demo" ? (
            <>
              <p className="plan__text">
                Payments aren't set up on this site, so this is a demonstration: you get Premium for {plan.demoDays} days and
                nothing is charged.
              </p>
              <div className="btn-row">
                <button type="button" className="btn btn--primary" disabled={busy} onClick={() => run(onDemoUpgrade)}>
                  {busy ? "Please wait…" : "Demo upgrade (no payment)"}
                </button>
              </div>
            </>
          ) : (
            <p className="plan__text">Upgrading isn't available right now.</p>
          )}
        </section>
      </div>
    </main>
  );
}

export default PricingPage;
