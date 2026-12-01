import { formatLevel } from "../utils/userUtils.js";

// Language and level of each chosen skill. Sits under the chips of a SkillPicker.
// chosen: [{ id, name, language, level }]   onChange(skillId, field, value)
function SkillDetails({ chosen, languages, levels, variant, onChange }) {
  if (chosen.length === 0) return null;

  return (
    <ul className="skill-details">
      {chosen.map((skill) => (
        <li key={skill.id} className="skill-details__row">
          <span className="skill-details__name">{skill.name}</span>
          <label className="field" htmlFor={`${variant}-${skill.id}-language`}>
            <span className="field__hint">Session language</span>
            <select
              id={`${variant}-${skill.id}-language`}
              className="input"
              aria-label={`Session language for ${skill.name}`}
              value={skill.language}
              onChange={(e) => onChange(skill.id, "language", e.target.value)}
            >
              {languages.map((language) => (
                <option key={language} value={language}>{language}</option>
              ))}
            </select>
          </label>
          <label className="field" htmlFor={`${variant}-${skill.id}-level`}>
            <span className="field__hint">{variant === "teach" ? "Level you teach up to" : "Your level"}</span>
            <select
              id={`${variant}-${skill.id}-level`}
              className="input"
              aria-label={`Level for ${skill.name}`}
              value={skill.level}
              onChange={(e) => onChange(skill.id, "level", e.target.value)}
            >
              {levels.map((level) => (
                <option key={level} value={level}>{formatLevel(level)}</option>
              ))}
            </select>
          </label>
        </li>
      ))}
    </ul>
  );
}

export default SkillDetails;
