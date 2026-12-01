import PageHeader from "../components/PageHeader.jsx";
import ConversationList from "../components/ConversationList.jsx";
import MessageThread from "../components/MessageThread.jsx";

// Conversations on the left, the open one on the right. On phones one at a time.
// thread: the open conversation (see App) or null.
function ChatPage({ chats, thread, currentUserId, onOpenChat, onCloseChat, onSend, onLoadOlder, onOpenProfile, onReport, onFindMatches }) {
  const open = thread ? chats.find((chat) => chat.partner.id === thread.partnerId) : null;

  return (
    <main className="page">
      <div className="wrap stack">
        <PageHeader title="Chat" />
        {chats.length === 0 ? (
          <div className="card empty-state">
            <h2>No conversations yet</h2>
            <p className="muted">You can chat once a request is accepted, or when you and someone else like each other.</p>
            <button type="button" className="btn btn--secondary" onClick={onFindMatches}>
              Find partners
            </button>
          </div>
        ) : (
          <div className={open ? "card card--flush chat chat--open" : "card card--flush chat"}>
            <ConversationList
              chats={chats}
              activeId={open ? open.partner.id : null}
              currentUserId={currentUserId}
              onOpen={onOpenChat}
            />
            {open ? (
              <MessageThread
                key={open.partner.id}
                partner={open.partner}
                thread={thread}
                currentUserId={currentUserId}
                onSend={onSend}
                onLoadOlder={onLoadOlder}
                onRetry={() => onOpenChat(open.partner.id)}
                onOpenProfile={onOpenProfile}
                onReport={onReport}
                onBack={onCloseChat}
              />
            ) : (
              <p className="empty chat__placeholder">
                {thread ? "This conversation isn't available any more." : "Choose a conversation."}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default ChatPage;
