import SkillChip from "./SkillChip.jsx";
import { getSkillsByIds } from "../utils/userUtils.js";

// The two sides of a swap: what the partner can teach you, and what you can teach them.
function SwapSkills({ theyTeachMe, iTeachThem, skills, partnerName }) {
  const rows = [
    { label: `${partnerName} teaches you`, ids: theyTeachMe, variant: "teach" },
    { label: "You teach them", ids: iTeachThem, variant: "learn" },
  ];

  return (
    <dl className="swap">
      {rows.map((row) => (
        <div key={row.label} className="swap__row">
          <dt className="label">{row.label}</dt>
          <dd className="chips">
            {getSkillsByIds(skills, row.ids).map((skill) => (
              <SkillChip key={skill.id} skill={skill} variant={row.variant} />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default SwapSkills;
