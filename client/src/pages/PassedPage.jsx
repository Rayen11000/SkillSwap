import { useState, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, Check, RotateCcw } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Avatar from "../components/Avatar.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import SwapSkills from "../components/SwapSkills.jsx";
import MatchScreen from "../components/MatchScreen.jsx";
import UpgradePrompt from "../components/UpgradePrompt.jsx";
import { formatDate } from "../utils/userUtils.js";

// Premium: everyone you swiped left on, newest first, with Like (a right swipe) and Return to deck.
// passedState: { status: "idle" | "loading" | "ready" | "error", error, items: [{ user, theyTeachMe, iTeachThem, passedAt }] }
// matchedCard: shown as the match screen after a Like that made a match. onLike / onReturn return promises.
function PassedPage({ passedState, plan, matchedCard, currentUser, skills, onLoad, onLike, onReturn, onCloseMatch, onRequest, onOpenChat, onUpgrade, onOpenProfile, onBack }) {
  const [busyId, setBusyId] = useState(null); // the row whose action is being saved
  const { premium } = plan;
  const { status, error, items } = passedState;

  // Load when the page opens, and again if Premium starts while it's open.
  useEffect(() => {
    if (premium) onLoad();
  }, [premium]);

  async function run(action, userId) {
    setBusyId(userId);
    await action(userId);
    setBusyId(null);
  }

  function renderList() {
    if (status === "loading" || status === "idle") return <p className="empty rows__empty" role="status">Loading…</p>;
    if (status === "error") {
      return (
        <div className="empty-state" role="alert">
          <p className="empty">{error}</p>
          <button type="button" className="btn btn--secondary" onClick={onLoad}>
            Try again
          </button>
        </div>
      );
    }
    if (items.length === 0) {
      return <p className="empty rows__empty">Nobody here. When you swipe left on someone, they show up in this list.</p>;
    }
    return (
      <ul className="rows" aria-label="People you passed on">
        {items.map((item) => (
          <li key={item.user.id} className="row admin-row">
            <div className="admin-row__main">
              <Avatar src={item.user.photo} name={item.user.name} size="md" />
              <div className="admin-row__text">
                <div className="request-row__title">
                  <button type="button" className="link-button" onClick={() => onOpenProfile(item.user.id)}>
                    {item.user.name}
                  </button>
                  {item.user.premium && <StatusBadge status="premium" />}
                </div>
                <span className="label">Passed {formatDate(item.passedAt)}</span>
                <SwapSkills theyTeachMe={item.theyTeachMe} iTeachThem={item.iTeachThem} skills={skills} partner={item.user} />
              </div>
            </div>
            <div className="admin-row__actions">
              <button
                type="button"
                className="btn btn--secondary"
                disabled={busyId !== null}
                onClick={() => run(onReturn, item.user.id)}
              >
                <RotateCcw aria-hidden="true" />
                Return to deck
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                disabled={busyId !== null}
                onClick={() => run(onLike, item.user.id)}
                aria-label={`Like ${item.user.name}`}
              >
                <Check aria-hidden="true" />
                Like
              </button>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="page">
        <div className="wrap narrow stack">
          <div>
            <button type="button" className="btn btn--text page__back" onClick={onBack}>
              <ArrowLeft aria-hidden="true" />
              Back
            </button>
            <PageHeader title="Passed" description="Everyone you swiped left on, newest first. Changed your mind? Like them, or put them back in your deck." />
          </div>

          {!premium ? (
            <UpgradePrompt
              title="See who you passed on with Premium"
              text="Swiped left too fast? Premium keeps a list of everyone you passed on, so you can like them after all."
              onUpgrade={onUpgrade}
            />
          ) : matchedCard ? (
            <MatchScreen
              card={matchedCard}
              currentUser={currentUser}
              skills={skills}
              onSendRequest={onRequest}
              onMessage={onOpenChat}
              onKeepSwiping={onCloseMatch}
              keepLabel="Back to Passed"
            />
          ) : (
            <div className="card card--flush">{renderList()}</div>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}

export default PassedPage;
