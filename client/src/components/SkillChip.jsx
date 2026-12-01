import { Check } from "lucide-react";

// One skill tag. `variant` "teach" = solid outline, "learn" = dashed outline.
// With `onToggle` it becomes a toggle button (used in SkillPicker).
function SkillChip({ skill, variant = "teach", selected = false, disabled = false, onToggle }) {
  const className = `chip chip--${variant}`;

  if (!onToggle) {
    return <span className={className}>{skill.name}</span>;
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
