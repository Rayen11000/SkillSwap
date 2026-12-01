import PageHeader from "../components/PageHeader.jsx";
import Tabs from "../components/Tabs.jsx";
import RequestRow from "../components/RequestRow.jsx";
import { getUserById } from "../utils/userUtils.js";
import { getRequestsForUser, countByStatus, getSwapSides, getRequestsToSchedule } from "../utils/exchangeUtils.js";

// Feature 3 dashboard: requests received and sent, with their status. Accept / decline incoming ones.
function RequestsPage({ requests, sessions, users, skills, currentUserId, tab, onTabChange, onRespond, onSchedule, onOpenProfile, onFindMatches }) {
  // A partner who just became hidden (blocked, banned) has no profile to show.
  const withPartner = requests.filter((r) => getUserById(users, r.fromUserId) && getUserById(users, r.toUserId));
  const { received, sent } = getRequestsForUser(withPartner, currentUserId);
  const list = tab === "sent" ? sent : received;
  const counts = countByStatus([...received, ...sent]);
  const toSchedule = getRequestsToSchedule(requests, sessions, currentUserId).map((r) => r.id);
  const pendingReceived = received.filter((r) => r.status === "pending").length;
  const skillName = (id) => skills.find((s) => s.id === id) || { name: "Unknown skill" };

  return (
    <main className="page">
      <div className="wrap stack">
        <PageHeader
          title="Requests"
          description={
            pendingReceived > 0
              ? `${pendingReceived} waiting for your answer.`
              : "You're all caught up."
          }
        >
          <button type="button" className="btn btn--secondary" onClick={onFindMatches}>
            Find partners
          </button>
        </PageHeader>

        <dl className="summary">
          {["pending", "accepted", "rejected"].map((status) => (
            <div key={status} className="summary__item">
              <dt className="label">{status === "rejected" ? "Declined" : status[0].toUpperCase() + status.slice(1)}</dt>
              <dd className="stat__value">{counts[status]}</dd>
            </div>
          ))}
        </dl>

        <div className="card card--flush">
          <Tabs
            label="Request direction"
            active={tab}
            onChange={onTabChange}
            tabs={[
              { id: "received", label: "Received", count: received.length },
              { id: "sent", label: "Sent", count: sent.length },
            ]}
          />
          <div role="tabpanel" aria-labelledby={`tab-${tab}`}>
            {list.length === 0 ? (
              <p className="empty rows__empty">
                {tab === "sent" ? "You haven't sent any requests yet." : "No requests yet."}
              </p>
            ) : (
              <ul className="rows">
                {list.map((request) => {
                  const partner = getUserById(users, tab === "sent" ? request.toUserId : request.fromUserId);
                  const sides = getSwapSides(request, currentUserId);
                  return (
                    <RequestRow
                      key={request.id}
                      request={request}
                      partner={partner}
                      iTeach={skillName(sides.iTeach)}
                      iLearn={skillName(sides.iLearn)}
                      direction={tab}
                      canSchedule={toSchedule.includes(request.id)}
                      onAccept={(id) => onRespond(id, "accepted")}
                      onDecline={(id) => onRespond(id, "rejected")}
                      onSchedule={onSchedule}
                      onOpenProfile={onOpenProfile}
                    />
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default RequestsPage;
