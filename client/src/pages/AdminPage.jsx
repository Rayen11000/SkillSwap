import { useState, useEffect } from "react";
import PageHeader from "../components/PageHeader.jsx";
import Tabs from "../components/Tabs.jsx";
import AdminUsers from "../components/AdminUsers.jsx";
import AdminReports from "../components/AdminReports.jsx";
import AdminReviews from "../components/AdminReviews.jsx";
import AdminLogList from "../components/AdminLogList.jsx";

// Admin dashboard: numbers, reports, users, reviews and the action log.
// adminApi: the admin API calls from App (they reject with a message when something fails).
function AdminPage({ adminApi, reasons, onNotice }) {
  const [tab, setTab] = useState("reports");
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");
  const [statsVersion, setStatsVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatsError("");
    adminApi
      .getStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((error) => {
        if (!cancelled) setStatsError(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, [statsVersion]);

  // Runs one admin action, tells the admin how it went, then refreshes the list and the numbers.
  async function handleAction(action, doneText, reload) {
    try {
      await action();
      onNotice(doneText);
    } catch (error) {
      onNotice(error.message, "error");
    }
    reload();
    setStatsVersion((version) => version + 1);
  }

  const tiles = stats && [
    { label: "Users", value: stats.users },
    { label: "Premium", value: stats.premiumUsers },
    { label: "Banned", value: stats.bannedUsers },
    { label: "Sessions", value: stats.sessions },
    { label: "Sessions done", value: stats.completedSessions },
    { label: "Open reports", value: stats.openReports },
  ];

  return (
    <main className="page">
      <div className="wrap stack">
        <PageHeader title="Admin" description="Handle reports and keep SkillSwap safe. Every action is logged." />

        {statsError ? (
          <div className="card empty-state" role="alert">
            <p className="empty">{statsError}</p>
            <button type="button" className="btn btn--secondary" onClick={() => setStatsVersion(statsVersion + 1)}>
              Try again
            </button>
          </div>
        ) : tiles ? (
          <dl className="summary summary--wide">
            {tiles.map((tile) => (
              <div key={tile.label} className="summary__item">
                <dt className="label">{tile.label}</dt>
                <dd className="stat__value">{tile.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="empty" role="status">Loading…</p>
        )}

        <div className="card card--flush">
          <Tabs
            label="Admin sections"
            active={tab}
            onChange={setTab}
            tabs={[
              { id: "reports", label: "Reports", count: stats ? stats.openReports : undefined },
              { id: "users", label: "Users" },
              { id: "reviews", label: "Reviews" },
              { id: "log", label: "Log" },
            ]}
          />
          <div role="tabpanel" aria-labelledby={`tab-${tab}`}>
            {tab === "reports" && <AdminReports adminApi={adminApi} reasons={reasons} onAction={handleAction} />}
            {tab === "users" && <AdminUsers adminApi={adminApi} onAction={handleAction} />}
            {tab === "reviews" && <AdminReviews adminApi={adminApi} onAction={handleAction} />}
            {tab === "log" && <AdminLogList adminApi={adminApi} />}
          </div>
        </div>
      </div>
    </main>
  );
}

export default AdminPage;
