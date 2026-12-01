import { useState, useEffect } from "react";
import Avatar from "./Avatar.jsx";
import ConfirmButton from "./ConfirmButton.jsx";
import PagedList from "./PagedList.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatDate } from "../utils/userUtils.js";

// Admin: search users, ban / unban them and remove their photo.
function AdminUsers({ adminApi, onAction }) {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");

  // Search shortly after typing stops, instead of on every letter.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <>
      <div className="admin__filter">
        <label className="field" htmlFor="admin-search">
          <span className="field__label">Search by name or email</span>
          <input id="admin-search" type="search" className="input" maxLength={100} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      </div>
      <PagedList
        listKey={search}
        load={(page) => adminApi.getUsers(search, page)}
        emptyText="No users found."
        label="Users"
        renderItem={(user, reload) => (
          <li key={user.id} className="row admin-row">
            <div className="admin-row__main">
              <Avatar src={user.photo} name={user.name} size="md" />
              <div className="admin-row__text">
                <div className="request-row__title">
                  <strong>{user.name}</strong>
                  {user.role === "admin" && <StatusBadge status="admin" />}
                  {user.premium && <StatusBadge status="premium" />}
                  {!user.emailVerified && <StatusBadge status="unverified" />}
                  {user.banned && <StatusBadge status="banned" />}
                </div>
                <span className="muted admin-row__wrap">{user.email || "No email"}</span>
                <span className="label">
                  Joined {formatDate(user.joinedAt)}
                  {user.location && `. ${user.location}`}
                  {user.premium && `. Premium until ${formatDate(user.premiumUntil)}`}
                </span>
              </div>
            </div>
            {user.role !== "admin" && (
              <div className="admin-row__actions">
                {user.premium ? (
                  <ConfirmButton
                    label="Revoke Premium"
                    question={`End ${user.name}'s Premium now? A subscription is cancelled too.`}
                    confirmLabel="Revoke"
                    onConfirm={() => onAction(() => adminApi.setPremium(user.id, false), `${user.name} is back on the free plan`, reload)}
                  />
                ) : (
                  <ConfirmButton
                    label="Grant Premium"
                    question={`Give ${user.name} 30 days of Premium?`}
                    confirmLabel="Grant"
                    onConfirm={() => onAction(() => adminApi.setPremium(user.id, true), `${user.name} has Premium`, reload)}
                  />
                )}
                {user.photo && (
                  <ConfirmButton
                    label="Remove photo"
                    question={`Remove ${user.name}'s photo?`}
                    confirmLabel="Remove photo"
                    onConfirm={() => onAction(() => adminApi.removePhoto(user.id), `Photo removed from ${user.name}'s profile`, reload)}
                  />
                )}
                {user.banned ? (
                  <ConfirmButton
                    label="Unban"
                    question={`Let ${user.name} log in again?`}
                    confirmLabel="Unban"
                    reasonLabel="Reason (optional)"
                    onConfirm={(reason) => onAction(() => adminApi.setBanned(user.id, false, reason), `${user.name} is unbanned`, reload)}
                  />
                ) : (
                  <ConfirmButton
                    label="Ban"
                    question={`Ban ${user.name}? This logs them out everywhere and hides them from everyone.`}
                    confirmLabel="Ban"
                    reasonLabel="Reason (optional)"
                    onConfirm={(reason) => onAction(() => adminApi.setBanned(user.id, true, reason), `${user.name} is banned`, reload)}
                  />
                )}
              </div>
            )}
          </li>
        )}
      />
    </>
  );
}

export default AdminUsers;
