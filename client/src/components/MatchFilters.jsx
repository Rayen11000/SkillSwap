import { Lock } from "lucide-react";
import { formatLevel } from "../utils/userUtils.js";

// Premium filters for swap matches: session language and level of what they'd teach you, and location.
// values: { language, level, location }. Free users see them locked.
function MatchFilters({ values, languages, levels, locked, onChange, onUpgrade }) {
  const set = (field, value) => onChange({ ...values, [field]: value });
  const isActive = Boolean(values.language || values.level || values.location);

  return (
    <div className="filters" role="group" aria-label="Filters">
      <label className="field" htmlFor="filter-language">
        <span className="field__hint">Language</span>
        <select id="filter-language" className="input" disabled={locked} value={values.language} onChange={(e) => set("language", e.target.value)}>
          <option value="">Any language</option>
          {languages.map((language) => (
            <option key={language} value={language}>{language}</option>
          ))}
        </select>
      </label>
      <label className="field" htmlFor="filter-level">
        <span className="field__hint">They teach at</span>
        <select id="filter-level" className="input" disabled={locked} value={values.level} onChange={(e) => set("level", e.target.value)}>
          <option value="">Any level</option>
          {levels.map((level) => (
            <option key={level} value={level}>{formatLevel(level)}</option>
          ))}
        </select>
      </label>
      <label className="field" htmlFor="filter-location">
        <span className="field__hint">Location</span>
        <input id="filter-location" className="input" disabled={locked} maxLength={100} placeholder="City or country" value={values.location} onChange={(e) => set("location", e.target.value)} />
      </label>
      {locked ? (
        <button type="button" className="btn btn--secondary" onClick={onUpgrade}>
          <Lock aria-hidden="true" />
          Unlock filters
        </button>
      ) : (
        <button type="button" className="btn btn--text" disabled={!isActive} onClick={() => onChange({ language: "", level: "", location: "" })}>
          Clear
        </button>
      )}
    </div>
  );
}

export default MatchFilters;
