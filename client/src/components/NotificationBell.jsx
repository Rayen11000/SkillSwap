import { useState, useEffect } from "react";
import { Bell } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { formatMessageTime } from "../utils/chatUtils.js";

// Bell with the unread count and a dropdown of the latest notifications.
// notifications: { items: [{ id, text, page, read, createdAt, actor }], unread }
function NotificationBell({ notifications, onOpen, onRead, onReadAll }) {
  const [open, setOpen] = useState(false);
  const { items, unread } = notifications;

  // Click elsewhere or press Escape to close.
  useEffect(() => {
    if (!open) return;
    function handleClick(event) {
      if (!event.target.closest(".bell")) setOpen(false);
    }
    function handleKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function handleOpen(item) {
    setOpen(false);
    onOpen(item);
  }

  return (
    <div className="bell">
      <button
        type="button"
        className="bell__button"
        aria-expanded={open}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        onClick={() => setOpen(!open)}
      >
        <Bell aria-hidden="true" />
        {unread > 0 && <span className="count-badge bell__count">{unread > 99 ? "99+" : unread}</span>}
      </button>

      {open && (
        <div className="bell__panel card" role="dialog" aria-label="Notifications">
          <div className="bell__head">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button type="button" className="link-button label" onClick={onReadAll}>
                Mark all as read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="empty bell__empty">Nothing yet.</p>
          ) : (
            <ul className="bell__list">
              {items.map((item) => (
                <li key={item.id} className={item.read ? "bell__item" : "bell__item bell__item--unread"}>
                  <button type="button" className="bell__open" onClick={() => handleOpen(item)}>
                    {item.actor && <Avatar src={item.actor.photo} name={item.actor.name} size="sm" />}
                    <span className="bell__text">
                      <span>{item.text}</span>
                      <span className="label">{formatMessageTime(item.createdAt)}</span>
                    </span>
                  </button>
                  {!item.read && (
                    <button
                      type="button"
                      className="bell__dot"
                      onClick={() => onRead(item)}
                      aria-label={`Mark as read: ${item.text}`}
                      title="Mark as read"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
