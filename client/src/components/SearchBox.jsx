import { Search } from "lucide-react";

// Search people by a skill they teach.
function SearchBox({ value, onChange }) {
  return (
    <label className="search" htmlFor="skill-search">
      <span className="visually-hidden">Search by skill</span>
      <Search aria-hidden="true" />
      <input
        id="skill-search"
        type="search"
        className="input"
        maxLength={50}
        placeholder="Search a skill, e.g. guitar"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export default SearchBox;
