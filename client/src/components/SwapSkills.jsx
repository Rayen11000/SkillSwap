import SkillChip from "./SkillChip.jsx";
import { getSkillsFromEntries } from "../utils/userUtils.js";

// The two sides of a swap: what the partner can teach you, and what you can teach them.
// Shows the partner's language and level: what they offer, and what they're after.
function SwapSkills({ theyTeachMe, iTeachThem, skills, partner }) {
  const partnerName = partner.name.split(" ")[0];
  const pick = (entries, ids) => getSkillsFromEntries(skills, entries.filter((entry) => ids.includes(entry.skillId)));
  const rows = [
    { label: `${partnerName} teaches you`, list: pick(partner.skillsToTeach, theyTeachMe), variant: "teach" },
    { label: "You teach them", list: pick(partner.skillsToLearn, iTeachThem), variant: "learn" },
  ];

  return (
    <dl className="swap">
      {rows.map((row) => (
        <div key={row.label} className="swap__row">
          <dt className="label">{row.label}</dt>
          <dd className="chips">
            {row.list.map((skill) => (
              <SkillChip key={skill.id} skill={skill} variant={row.variant} />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default SwapSkills;
