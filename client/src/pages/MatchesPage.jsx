import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import ChoiceChips from "../components/ChoiceChips.jsx";
import MatchCard from "../components/MatchCard.jsx";
import { getMatchesForUser, filterMatchesByCategory } from "../utils/matchUtils.js";
import { getLatestRequestBetween } from "../utils/exchangeUtils.js";

// Feature 2: partners whose skills complement the current user's, best match first.
function MatchesPage({ users, currentUserId, skills, categories, reviews, requests, onOpenProfile, onRequest }) {
  const [category, setCategory] = useState("all");

  const allMatches = getMatchesForUser(users, reviews, currentUserId);
  const matches = filterMatchesByCategory(allMatches, skills, category);
  const usedCategories = categories.filter(
    (c) => filterMatchesByCategory(allMatches, skills, c).length > 0
  );
  const options = [{ value: "all", label: "All" }, ...usedCategories.map((c) => ({ value: c, label: c }))];

  return (
    <main className="page">
      <div className="wrap stack">
        <PageHeader
          title="Your matches"
          description={`${allMatches.length} people can teach you something you want to learn and want to learn something you teach. Best fit first.`}
        />

        {allMatches.length > 0 && (
          <ChoiceChips
            name="match-category"
            legend="Filter by skill category"
            hideLegend
            options={options}
            value={category}
            onChange={setCategory}
          />
        )}

        {matches.length === 0 ? (
          <div className="card empty-state">
            <h2>No matches yet</h2>
            <p className="muted">Add more skills to your profile to widen your matches.</p>
          </div>
        ) : (
          <div className="grid-3">
            {matches.map((match) => {
              const latest = getLatestRequestBetween(requests, currentUserId, match.user.id);
              return (
                <MatchCard
                  key={match.user.id}
                  match={match}
                  skills={skills}
                  requestStatus={latest ? latest.status : null}
                  onOpenProfile={onOpenProfile}
                  onRequest={onRequest}
                />
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default MatchesPage;
