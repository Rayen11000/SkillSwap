import { Check } from "lucide-react";
import { formatLevel } from "../utils/userUtils.js";

// One skill tag. `variant` "teach" = solid outline, "learn" = dashed outline.
// Shows the session language and level when the skill has them.
// With `onToggle` it becomes a toggle button (used in SkillPicker).
function SkillChip({ skill, variant = "teach", selected = false, disabled = false, onToggle }) {
  const className = `chip chip--${variant}`;

  if (!onToggle) {
    const details = [skill.language, formatLevel(skill.level)].filter(Boolean).join(", ");
    return (
      <span className={className}>
        {skill.name}
        {details && <span className="chip__details">{details}</span>}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={className}
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onToggle(skill.id)}
    >
      {selected && <Check aria-hidden="true" />}
      {skill.name}
    </button>
  );
}

export default SkillChip;
