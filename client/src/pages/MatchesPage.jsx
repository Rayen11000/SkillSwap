import { useState, useEffect } from "react";
import PageHeader from "../components/PageHeader.jsx";
import ChoiceChips from "../components/ChoiceChips.jsx";
import MatchCard from "../components/MatchCard.jsx";
import PracticeCard from "../components/PracticeCard.jsx";
import MatchFilters from "../components/MatchFilters.jsx";
import SearchBox from "../components/SearchBox.jsx";
import SearchResults from "../components/SearchResults.jsx";
import UpgradePrompt from "../components/UpgradePrompt.jsx";
import Tabs from "../components/Tabs.jsx";
import {
  withCurrentRatings,
  filterMatchesByCategory,
  joinPracticePartners,
  filterPracticeByCategory,
} from "../utils/matchUtils.js";
import { getLatestRequestBetween } from "../utils/exchangeUtils.js";

const NO_FILTERS = { language: "", level: "", location: "" };

// Feature 2, in two tabs. Swap partners: skills that complement yours, best match first.
// Practice partners (Premium): people learning the same skill in the same language.
// onFilter(filters) resolves to the filtered cards (Premium, checked by the server).
// Searching a skill shows everyone who teaches it instead: onSearch(params) resolves to { items, more }.
function MatchesPage({ users, currentUserId, skills, badges, categories, skillOptions, matches, premium, practicePartners, reviews, requests, tab, onTabChange, onFilter, onSearch, onUpgrade, onOpenProfile, onRequest, onReport }) {
  const [category, setCategory] = useState("all");

  const [filters, setFilters] = useState(NO_FILTERS);
  const [filtered, setFiltered] = useState({ status: "idle", cards: [], error: "" }); // "idle" | "loading" | "ready" | "error"
  const [retry, setRetry] = useState(0);

  const hasFilters = premium && Boolean(filters.language || filters.level || filters.location.trim());

  // Ask the server shortly after the last change; answers to older filters are ignored.
  useEffect(() => {
    if (!hasFilters) {
      setFiltered({ status: "idle", cards: [], error: "" });
      return;
    }
    let cancelled = false;
    setFiltered((state) => ({ ...state, status: "loading" }));
    const timer = setTimeout(() => {
      onFilter(filters)
        .then((cards) => {
          if (!cancelled) setFiltered({ status: "ready", cards, error: "" });
        })
        .catch((error) => {
          if (!cancelled) setFiltered({ status: "error", cards: [], error: error.message });
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [hasFilters, filters.language, filters.level, filters.location, matches, retry]);

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState({ status: "idle", items: [], more: false, error: "" });
  const searching = query.trim() !== "";

  // Search shortly after typing stops, together with the Premium filters.
  useEffect(() => {
    if (!searching) {
      setSearch({ status: "idle", items: [], more: false, error: "" });
      return;
    }
    let cancelled = false;
    setSearch((state) => ({ ...state, status: state.status === "ready" ? "ready" : "loading" }));
    const timer = setTimeout(() => {
      onSearch({ q: query.trim(), ...(premium ? { ...filters, location: filters.location.trim() } : {}) })
        .then((data) => {
          if (!cancelled) setSearch({ status: "ready", error: "", ...data });
        })
        .catch((error) => {
          if (!cancelled) setSearch({ status: "error", items: [], more: false, error: error.message });
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, premium, filters.language, filters.level, filters.location, retry]);

  const isPractice = tab === "practice" && !searching;
  const practiceLocked = isPractice && !premium;
  const allMatches = withCurrentRatings(hasFilters ? filtered.cards : matches, reviews);
  const allPractice = joinPracticePartners(practicePartners, users, reviews);
  const inCategory = (skillId, c) => c === "all" || skills.some((s) => s.id === skillId && s.category === c);
  const searchItems = withCurrentRatings(search.items, reviews);
  const filterBy = (c) =>
    searching ? searchItems.filter((item) => item.skillIds.some((id) => inCategory(id, c))) :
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
            searching
              ? "Everyone who teaches that skill. You can request a swap where it works both ways."
              : isPractice
              ? "People learning the same skill as you, in the same language and at a similar level. Nobody teaches: you practise together."
              : `${matches.length} people can teach you something you want to learn and want to learn something you teach. Best fit first.`
          }
        />

        <SearchBox value={query} onChange={setQuery} />

        {!searching && (
        <div className="card card--flush">
          <Tabs
            label="Kind of partner"
            active={tab}
            onChange={handleTabChange}
            tabs={[
              { id: "swap", label: "Swap partners", count: matches.length },
              { id: "practice", label: "Practice partners", count: premium ? allPractice.length : undefined, locked: !premium },
            ]}
          />
        </div>
        )}

        <div className="stack" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {!isPractice && (
            <MatchFilters
              values={filters}
              languages={skillOptions.languages}
              levels={skillOptions.levels}
              locked={!premium}
              onChange={setFilters}
              onUpgrade={onUpgrade}
            />
          )}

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

          {searching ? (
            search.status === "error" ? (
              <div className="card empty-state" role="alert">
                <p className="empty">{search.error}</p>
                <button type="button" className="btn btn--secondary" onClick={() => setRetry(retry + 1)}>
                  Try again
                </button>
              </div>
            ) : search.status !== "ready" ? (
              <p className="empty" role="status">Searching…</p>
            ) : list.length === 0 ? (
              <div className="card empty-state">
                <h2>Nobody found</h2>
                <p className="muted">Try part of the skill's name, or remove a filter.</p>
              </div>
            ) : (
              <SearchResults
                items={list}
                more={search.more}
                skills={skills}
                badges={badges}
                requests={requests}
                currentUserId={currentUserId}
                onOpenProfile={onOpenProfile}
                onRequest={onRequest}
              />
            )
          ) : practiceLocked ? (
            <UpgradePrompt
              title="Practice partners are part of Premium"
              text="Find people learning the same skill as you and practise together. You can still accept practice requests for free."
              onUpgrade={onUpgrade}
            />
          ) : !isPractice && filtered.status === "loading" ? (
            <p className="empty" role="status">Loading…</p>
          ) : !isPractice && filtered.status === "error" ? (
            <div className="card empty-state" role="alert">
              <p className="empty">{filtered.error}</p>
              <button type="button" className="btn btn--secondary" onClick={() => setRetry(retry + 1)}>
                Try again
              </button>
            </div>
          ) : list.length === 0 ? (
            <div className="card empty-state">
              <h2>{isPractice ? "No practice partners yet" : hasFilters ? "Nobody fits these filters" : "No matches yet"}</h2>
              <p className="muted">
                {!isPractice && hasFilters
                  ? "Try another language, level or place."
                  : isPractice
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
                    badges={badges[item.user.id]}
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
                    badges={badges[item.user.id]}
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
