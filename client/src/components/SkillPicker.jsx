import SkillChip from "./SkillChip.jsx";
import { groupSkillsByCategory } from "../utils/userUtils.js";

// Lets the user toggle skills, grouped by category.
// `blockedIds` are skills already chosen in the other list (you can't teach and learn the same skill).
function SkillPicker({ legend, hint, skills, categories, selectedIds, blockedIds = [], variant, error, onChange }) {
  const groups = groupSkillsByCategory(skills, categories);
  const errorId = `${variant}-picker-error`;

  function handleToggle(skillId) {
    if (selectedIds.includes(skillId)) {
      onChange(selectedIds.filter((id) => id !== skillId));
    } else {
      onChange([...selectedIds, skillId]);
    }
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
                  selected={selectedIds.includes(skill.id)}
                  disabled={blockedIds.includes(skill.id)}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default SkillPicker;
