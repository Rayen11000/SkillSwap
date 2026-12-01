import Avatar from "./Avatar.jsx";
import { formatMessageTime } from "../utils/chatUtils.js";

// Everyone you can chat with, latest conversation first.
// chats: [{ partner, lastMessage, lastMessageAt, unread }]
function ConversationList({ chats, activeId, currentUserId, onOpen }) {
  return (
    <ul className="chat-list" aria-label="Conversations">
      {chats.map(({ partner, lastMessage, lastMessageAt, unread }) => (
        <li key={partner.id}>
          <button
            type="button"
            className="chat-list__item"
            aria-current={partner.id === activeId ? "true" : undefined}
            onClick={() => onOpen(partner.id)}
          >
            <Avatar src={partner.photo} name={partner.name} size="md" />
            <span className="chat-list__text">
              <span className="chat-list__top">
                <strong>{partner.name}</strong>
                {lastMessageAt && <span className="label">{formatMessageTime(lastMessageAt)}</span>}
              </span>
              <span className="chat-list__top">
                <span className={unread > 0 ? "chat-list__preview chat-list__preview--unread" : "chat-list__preview"}>
                  {lastMessage ? `${lastMessage.senderId === currentUserId ? "You: " : ""}${lastMessage.text}` : "Say hello"}
                </span>
                {unread > 0 && (
                  <span className="count-badge" aria-label={`${unread} unread`}>
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default ConversationList;
