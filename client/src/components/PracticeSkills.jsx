import SkillChip from "./SkillChip.jsx";
import { formatLevel } from "../utils/userUtils.js";

// Skills two people are both learning, with each person's level.
// shared: [{ skillId, language, myLevel, theirLevel }]
function PracticeSkills({ shared, skills, partnerName }) {
  return (
    <dl className="swap">
      <div className="swap__row">
        <dt className="label">You're both learning</dt>
        <dd className="practice">
          {shared.map((item) => {
            const skill = skills.find((s) => s.id === item.skillId);
            if (!skill) return null;
            return (
              <div key={item.skillId} className="practice__item">
                <SkillChip skill={{ ...skill, language: item.language }} variant="learn" />
                <span className="label">
                  You: {formatLevel(item.myLevel)}. {partnerName}: {formatLevel(item.theirLevel)}.
                </span>
              </div>
            );
          })}
        </dd>
      </div>
    </dl>
  );
}

export default PracticeSkills;
