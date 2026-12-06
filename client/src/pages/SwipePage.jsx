import { useState, useEffect } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Check, History, Lock, MessageCircle, Send, Undo2, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Tabs from "../components/Tabs.jsx";
import Avatar from "../components/Avatar.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import SwipeCard from "../components/SwipeCard.jsx";
import MatchScreen from "../components/MatchScreen.jsx";
import LikesList from "../components/LikesList.jsx";
import UpgradePrompt from "../components/UpgradePrompt.jsx";
import { getLatestRequestBetween, canRequestExchange } from "../utils/exchangeUtils.js";
import { formatDate } from "../utils/userUtils.js";

// Swipe deck: right (like) or left (pass) on people whose swap works both ways, and the list of mutual likes.
// swipeState: { status: "loading" | "ready" | "error", error, cards, hasMore, canUndo, mutualLikes, likes }
// matchedCard: the person just matched with, or null.
// plan: free users have daily limits on swipes and undos (plan.undosLeft), and likes and the Passed list are locked.
function SwipePage({ swipeState, matchedCard, plan, currentUser, skills, badges, requests, onLoad, onSwipe, onUndo, onCloseMatch, onRequest, onOpenChat, onUpgrade, onOpenPassed, onOpenProfile, onReport }) {
  const [tab, setTab] = useState("deck");
  const [direction, setDirection] = useState("right");
  const [busy, setBusy] = useState(false);
  const [showUndoPrompt, setShowUndoPrompt] = useState(false); // after clicking the locked undo button

  const { status, error, cards, hasMore, canUndo, mutualLikes, likes } = swipeState;
  const { premium, swipesLeft, undosLeft } = plan;
  const limitReached = !premium && swipesLeft === 0;
  const undoLocked = !premium && undosLeft === 0;
  const undoLabel = premium
    ? "Undo last swipe"
    : undoLocked
      ? "Undo last swipe (used today: Premium has no limit)"
      : `Undo last swipe (${undosLeft} free today)`;
  const top = status === "ready" ? cards[0] : null;
  const deckActive = tab === "deck" && !matchedCard && Boolean(top) && !busy && !limitReached;

  // Fresh deck each time the page opens.
  useEffect(() => {
    onLoad();
  }, []);

  // Deck finished but the server has more: fetch the next ones.
  useEffect(() => {
    if (status === "ready" && cards.length === 0 && hasMore && !busy) onLoad();
  }, [status, cards.length, hasMore, busy]);

  async function swipe(liked) {
    if (!deckActive) return;
    setDirection(liked ? "right" : "left");
    setBusy(true);
    await onSwipe(top, liked);
    setBusy(false);
  }

  async function swipeBack(card, liked) {
    setBusy(true);
    await onSwipe(card, liked);
    setBusy(false);
    if (liked) setTab("deck"); // where the match screen shows
  }

  async function undo() {
    setBusy(true);
    await onUndo();
    setBusy(false);
  }

  // Arrow keys swipe too, except while typing or with a modifier key.
  useEffect(() => {
    function handleKey(event) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (!deckActive) return;
      event.preventDefault();
      swipe(event.key === "ArrowRight");
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [deckActive, top?.user.id]);

  function renderDeck() {
    if (matchedCard) {
      return (
        <MatchScreen
          card={matchedCard}
          currentUser={currentUser}
          skills={skills}
          onSendRequest={(userId) => onRequest(userId)}
          onMessage={(userId) => onOpenChat(userId)}
          onKeepSwiping={onCloseMatch}
        />
      );
    }
    return (
      <>
        <div className="deck" aria-live="polite">
          <AnimatePresence custom={direction} initial={false}>
            {top && (
              <SwipeCard
                key={top.user.id}
                card={top}
                skills={skills}
                badges={badges[top.user.id]}
                direction={direction}
                disabled={!deckActive}
                onSwipe={swipe}
                onOpenProfile={onOpenProfile}
                onReport={onReport}
              />
            )}
          </AnimatePresence>
          {!top && !hasMore && (
            <div className="card empty-state">
              <h2>You've seen everyone</h2>
              <p className="muted">
                Add more skills to your profile to meet more people, or come back later. People you passed are still on the
                Matches page and in your Passed list.
              </p>
              <button type="button" className="btn btn--secondary" onClick={onLoad}>
                Check again
              </button>
            </div>
          )}
        </div>

        {limitReached && top && (
          <UpgradePrompt
            title="That's all your swipes for today"
            text={`Free members get ${plan.limits.swipes} a day, starting again at midnight UTC. Premium has no limit.`}
            onUpgrade={onUpgrade}
          />
        )}
        {undoLocked && showUndoPrompt && (
          <UpgradePrompt
            title="You've used today's free undo"
            text={`Free members get ${plan.limits.undos} undo a day, back at midnight UTC. Premium can undo as often as it likes.`}
            onUpgrade={onUpgrade}
          />
        )}

        <div className="deck__controls">
          <button
            type="button"
            className="deck__button deck__button--small"
            onClick={undoLocked ? () => setShowUndoPrompt(true) : undo}
            disabled={!undoLocked && (!canUndo || busy)}
            aria-label={undoLabel}
            title={undoLabel}
          >
            {undoLocked ? <Lock aria-hidden="true" /> : <Undo2 aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="deck__button deck__button--pass"
            onClick={() => swipe(false)}
            disabled={!deckActive}
            aria-label={top ? `Pass on ${top.user.name}` : "Pass"}
          >
            <X aria-hidden="true" />
          </button>
          <button
            type="button"
            className="deck__button deck__button--like"
            onClick={() => swipe(true)}
            disabled={!deckActive}
            aria-label={top ? `Like ${top.user.name}` : "Like"}
          >
            <Check aria-hidden="true" />
          </button>
        </div>
        <p className="deck__hint field__hint">Swipe right to like, left to pass. Arrow keys work too.{!premium && ` ${swipesLeft} of ${plan.limits.swipes} swipes left today.`}</p>
        <div className="deck__more">
          <button type="button" className="btn btn--text" onClick={onOpenPassed}>
            {premium ? <History aria-hidden="true" /> : <Lock aria-hidden="true" />}
            People you passed{!premium && " (Premium)"}
          </button>
        </div>
      </>
    );
  }

  function renderMutualLikes() {
    if (mutualLikes.length === 0) {
      return <p className="empty rows__empty">No mutual likes yet. When someone you like likes you back, they show up here.</p>;
    }
    return (
      <ul className="rows">
        {mutualLikes.map((item) => {
          const latest = getLatestRequestBetween(requests, currentUser.id, item.user.id);
          const linesUp = item.theyTeachMe.length > 0 && item.iTeachThem.length > 0;
          const canRequest = linesUp && canRequestExchange(requests, currentUser.id, item.user.id);
          return (
            <li key={item.user.id} className="row admin-row">
              <div className="admin-row__main">
                <Avatar src={item.user.photo} name={item.user.name} size="md" />
                <div className="admin-row__text">
                  <button type="button" className="link-button" onClick={() => onOpenProfile(item.user.id)}>
                    {item.user.name}
                  </button>
                  <span className="label">Matched {formatDate(item.matchedAt)}</span>
                  {!linesUp && <span className="muted">Your skills don't line up any more.</span>}
                </div>
              </div>
              <div className="admin-row__actions">
                <button type="button" className="btn btn--secondary" onClick={() => onOpenChat(item.user.id)}>
                  <MessageCircle aria-hidden="true" />
                  Message
                </button>
                {canRequest ? (
                  <button type="button" className="btn btn--secondary" onClick={() => onRequest(item.user.id)}>
                    <Send aria-hidden="true" />
                    Send swap request
                  </button>
                ) : (
                  latest && latest.status !== "rejected" && <StatusBadge status={latest.status} />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="page">
        <div className="wrap swipe-page stack">
          <PageHeader title="Swipe" description="People whose skills fit yours, one at a time. If you like each other, it's a match." />

          <div className="card card--flush">
            <Tabs
              label="Swipe sections"
              active={tab}
              onChange={setTab}
              tabs={[
                { id: "deck", label: "Deck" },
                { id: "mutual", label: "Mutual likes", count: status === "ready" ? mutualLikes.length : undefined },
                { id: "likes", label: "Likes you", locked: !premium, count: premium && status === "ready" ? likes.length : undefined },
              ]}
            />
            {tab === "likes" && premium && status === "ready" && (
              <div role="tabpanel" aria-labelledby="tab-likes">
                <LikesList cards={likes} skills={skills} disabled={busy} onSwipe={swipeBack} onOpenProfile={onOpenProfile} />
              </div>
            )}
            {tab === "mutual" && status === "ready" && (
              <div role="tabpanel" aria-labelledby="tab-mutual">{renderMutualLikes()}</div>
            )}
          </div>

          {tab === "likes" && !premium && (
            <UpgradePrompt
              title="See who liked you with Premium"
              text="Skip the guessing: see everyone who swiped right on you and like them back."
              onUpgrade={onUpgrade}
            />
          )}
          {status === "loading" && <p className="empty" role="status">Loading…</p>}
          {status === "error" && (
            <div className="card empty-state" role="alert">
              <p className="empty">{error}</p>
              <button type="button" className="btn btn--secondary" onClick={onLoad}>
                Try again
              </button>
            </div>
          )}
          {tab === "deck" && status === "ready" && (
            <div role="tabpanel" aria-labelledby="tab-deck">{renderDeck()}</div>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}

export default SwipePage;
