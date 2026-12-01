import SkillChip from "./SkillChip.jsx";

// Read-only titled list of skill chips ("Teaches" / "Wants to learn").
function SkillList({ title, skills, variant, emptyText }) {
  return (
    <div className="skill-list">
      <h3>{title}</h3>
      {skills.length === 0 ? (
        <p className="empty">{emptyText}</p>
      ) : (
        <ul className="chips">
          {skills.map((skill) => (
            <li key={skill.id}>
              <SkillChip skill={skill} variant={variant} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SkillList;
