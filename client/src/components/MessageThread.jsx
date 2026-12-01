import { useState, useEffect } from "react";
import { ArrowLeft, Flag, Send } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { formatMessageTime, validateMessage } from "../utils/chatUtils.js";

const getList = () => document.getElementById("message-list");

// One open conversation: messages, older ones on request, and the box to write in.
// thread: { status, error, messages, hasMore, partnerReadSeq }. onSend resolves to true when sent.
function MessageThread({ partner, thread, currentUserId, onSend, onLoadOlder, onRetry, onOpenProfile, onReport, onBack }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const { status, messages, hasMore, partnerReadSeq } = thread;
  const last = messages[messages.length - 1];
  const myLastSeq = messages.reduce((seq, m) => (m.senderId === currentUserId ? m.seq : seq), 0);

  // A new last message (or a newly opened chat) scrolls to the end. Loading older ones doesn't.
  useEffect(() => {
    const list = getList();
    if (list) list.scrollTop = list.scrollHeight;
  }, [status, last?.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;
    const problem = validateMessage(text);
    setError(problem || "");
    if (problem) return;
    setSending(true);
    const sent = await onSend(text);
    setSending(false);
    if (sent) setText("");
  }

  // Enter sends, Shift+Enter starts a new line (and never in the middle of composing a character).
  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) handleSubmit(event);
  }

  // Keeps the messages on screen where they are while older ones appear above.
  async function handleLoadOlder() {
    const list = getList();
    const fromEnd = list.scrollHeight - list.scrollTop;
    setLoadingOlder(true);
    await onLoadOlder();
    setLoadingOlder(false);
    requestAnimationFrame(() => {
      const current = getList();
      if (current) current.scrollTop = current.scrollHeight - fromEnd;
    });
  }

  return (
    <section className="thread" aria-label={`Chat with ${partner.name}`}>
      <header className="thread__head">
        <button type="button" className="btn btn--text btn--icon thread__back" onClick={onBack} aria-label="Back to conversations">
          <ArrowLeft aria-hidden="true" />
        </button>
        <Avatar src={partner.photo} name={partner.name} size="md" />
        <button type="button" className="link-button thread__name" onClick={() => onOpenProfile(partner.id)}>
          {partner.name}
        </button>
        <button
          type="button"
          className="btn btn--text btn--icon"
          onClick={() => onReport(partner)}
          aria-label={`Report ${partner.name}`}
          title="Report user"
        >
          <Flag aria-hidden="true" />
        </button>
      </header>

      {status === "loading" && <p className="empty thread__state" role="status">Loading…</p>}
      {status === "error" && (
        <div className="empty-state thread__state" role="alert">
          <p className="empty">{thread.error}</p>
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
      {status === "ready" && (
        <div id="message-list" className="thread__list" role="log" aria-live="polite" tabIndex={0} aria-label="Messages">
          {hasMore && (
            <button type="button" className="btn btn--secondary thread__older" disabled={loadingOlder} onClick={handleLoadOlder}>
              {loadingOlder ? "Loading…" : "Load older messages"}
            </button>
          )}
          {messages.length === 0 && <p className="empty">No messages yet. Say hello to {partner.name.split(" ")[0]}.</p>}
          {messages.map((message) => {
            const mine = message.senderId === currentUserId;
            return (
              <div key={message.id} className={mine ? "message message--mine" : "message"}>
                <span className="visually-hidden">{mine ? "You" : partner.name}: </span>
                <p className="message__text">{message.text}</p>
                <span className="message__meta">
                  {formatMessageTime(message.createdAt)}
                  {mine && message.seq === myLastSeq && (message.seq <= partnerReadSeq ? " · Read" : " · Sent")}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <form className="thread__form" onSubmit={handleSubmit} noValidate>
        <label className="visually-hidden" htmlFor="message-text">Message to {partner.name}</label>
        <textarea
          id="message-text"
          className="input thread__input"
          rows={1}
          value={text}
          disabled={status !== "ready"}
          placeholder="Write a message"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? "message-error" : undefined}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button type="submit" className="btn btn--primary" disabled={sending || status !== "ready"} aria-label="Send">
          <Send aria-hidden="true" />
        </button>
        {error && <p id="message-error" className="field__error thread__error">{error}</p>}
      </form>
    </section>
  );
}

export default MessageThread;
