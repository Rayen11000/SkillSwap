import SkillChip from "./SkillChip.jsx";
import SkillDetails from "./SkillDetails.jsx";
import { groupSkillsByCategory, getSkillEntry, getSkillsFromEntries } from "../utils/userUtils.js";

// Lets the user toggle skills, grouped by category, then set a language and level for each chosen one.
// entries: [{ skillId, language, level }]
// `blockedIds` are skills already chosen in the other list (you can't teach and learn the same skill).
function SkillPicker({ legend, hint, skills, categories, skillOptions, entries, blockedIds = [], variant, error, onChange }) {
  const groups = groupSkillsByCategory(skills, categories);
  const errorId = `${variant}-picker-error`;
  const { languages, levels } = skillOptions;

  // A new skill starts with the language of the previous one, so it's picked once.
  function handleToggle(skillId) {
    if (getSkillEntry(entries, skillId)) {
      onChange(entries.filter((entry) => entry.skillId !== skillId));
    } else {
      const last = entries[entries.length - 1];
      onChange([...entries, { skillId, language: last ? last.language : languages[0], level: levels[0] }]);
    }
  }

  function handleDetail(skillId, field, value) {
    onChange(entries.map((entry) => (entry.skillId === skillId ? { ...entry, [field]: value } : entry)));
  }

  return (
    <fieldset className="picker" aria-describedby={error ? errorId : undefined}>
      <legend className="picker__legend">
        <h3>{legend}</h3>
        <span className="field__hint">{hint}</span>
      </legend>
      <div className="picker__groups">
        {groups.map((group) => (
          <div key={group.category} className="picker__group">
            <span className="label">{group.category}</span>
            <div className="chips">
              {group.skills.map((skill) => (
                <SkillChip
                  key={skill.id}
                  skill={skill}
                  variant={variant}
                  selected={Boolean(getSkillEntry(entries, skill.id))}
                  disabled={blockedIds.includes(skill.id)}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <SkillDetails
        chosen={getSkillsFromEntries(skills, entries)}
        languages={languages}
        levels={levels}
        variant={variant}
        onChange={handleDetail}
      />
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default SkillPicker;
