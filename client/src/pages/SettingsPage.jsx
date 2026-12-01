import { ArrowLeft } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Avatar from "../components/Avatar.jsx";
import ConfirmButton from "../components/ConfirmButton.jsx";
import { formatDate } from "../utils/userUtils.js";

// Account settings. For now: the people you blocked.
// blocks: [{ id, name, photo, blockedAt }]
function SettingsPage({ blocks, onUnblock, onBack }) {
  return (
    <main className="page">
      <div className="wrap narrow stack">
        <div>
          <button type="button" className="btn btn--text page__back" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            Back to profile
          </button>
          <PageHeader title="Settings" />
        </div>

        <section className="card section-card" aria-labelledby="blocked-title">
          <h2 id="blocked-title">Blocked people</h2>
          {blocks.length === 0 ? (
            <p className="empty">You haven't blocked anyone.</p>
          ) : (
            <ul className="rows rows--plain">
              {blocks.map((person) => (
                <li key={person.id} className="row admin-row">
                  <div className="admin-row__main">
                    <Avatar src={person.photo} name={person.name} size="md" />
                    <div className="admin-row__text">
                      <strong>{person.name}</strong>
                      <span className="label">Blocked {formatDate(person.blockedAt)}</span>
                    </div>
                  </div>
                  <div className="admin-row__actions">
                    <ConfirmButton
                      label="Unblock"
                      question={`Unblock ${person.name}? You'll see each other again.`}
                      confirmLabel="Unblock"
                      onConfirm={() => onUnblock(person)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default SettingsPage;
