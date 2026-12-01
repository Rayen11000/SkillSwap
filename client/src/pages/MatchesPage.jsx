import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import ChoiceChips from "../components/ChoiceChips.jsx";
import MatchCard from "../components/MatchCard.jsx";
import PracticeCard from "../components/PracticeCard.jsx";
import Tabs from "../components/Tabs.jsx";
import {
  getMatchesForUser,
  filterMatchesByCategory,
  joinPracticePartners,
  filterPracticeByCategory,
} from "../utils/matchUtils.js";
import { getLatestRequestBetween } from "../utils/exchangeUtils.js";

// Feature 2, in two tabs. Swap partners: skills that complement yours, best match first.
// Practice partners: people learning the same skill in the same language.
function MatchesPage({ users, currentUserId, skills, categories, practicePartners, reviews, requests, tab, onTabChange, onOpenProfile, onRequest, onReport }) {
  const [category, setCategory] = useState("all");

  const isPractice = tab === "practice";
  const allMatches = getMatchesForUser(users, reviews, currentUserId);
  const allPractice = joinPracticePartners(practicePartners, users, reviews);
  const filterBy = (c) =>
    isPractice ? filterPracticeByCategory(allPractice, skills, c) : filterMatchesByCategory(allMatches, skills, c);

  const usedCategories = categories.filter((c) => filterBy(c).length > 0);
  // A category can vanish when the matches change: fall back to everyone.
  const activeCategory = usedCategories.includes(category) ? category : "all";
  const list = filterBy(activeCategory);
  const options = [{ value: "all", label: "All" }, ...usedCategories.map((c) => ({ value: c, label: c }))];
  const statusWith = (userId) => {
    const latest = getLatestRequestBetween(requests, currentUserId, userId, tab);
    return latest ? latest.status : null;
  };

  function handleTabChange(nextTab) {
    setCategory("all");
    onTabChange(nextTab);
  }

  return (
    <main className="page">
      <div className="wrap stack">
        <PageHeader
          title="Your matches"
          description={
            isPractice
              ? "People learning the same skill as you, in the same language and at a similar level. Nobody teaches: you practise together."
              : `${allMatches.length} people can teach you something you want to learn and want to learn something you teach. Best fit first.`
          }
        />

        <div className="card card--flush">
          <Tabs
            label="Kind of partner"
            active={tab}
            onChange={handleTabChange}
            tabs={[
              { id: "swap", label: "Swap partners", count: allMatches.length },
              { id: "practice", label: "Practice partners", count: allPractice.length },
            ]}
          />
        </div>

        <div className="stack" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {usedCategories.length > 0 && (
            <ChoiceChips
              name="match-category"
              legend="Filter by skill category"
              hideLegend
              options={options}
              value={activeCategory}
              onChange={setCategory}
            />
          )}

          {list.length === 0 ? (
            <div className="card empty-state">
              <h2>{isPractice ? "No practice partners yet" : "No matches yet"}</h2>
              <p className="muted">
                {isPractice
                  ? "Add skills you want to learn, and check their language and level on your profile."
                  : "Add more skills to your profile to widen your matches."}
              </p>
            </div>
          ) : (
            <div className="grid-3">
              {list.map((item) =>
                isPractice ? (
                  <PracticeCard
                    key={item.user.id}
                    partner={item}
                    skills={skills}
                    requestStatus={statusWith(item.user.id)}
                    onOpenProfile={onOpenProfile}
                    onRequest={onRequest}
                    onReport={onReport}
                  />
                ) : (
                  <MatchCard
                    key={item.user.id}
                    match={item}
                    skills={skills}
                    requestStatus={statusWith(item.user.id)}
                    onOpenProfile={onOpenProfile}
                    onRequest={onRequest}
                    onReport={onReport}
                  />
                )
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default MatchesPage;
