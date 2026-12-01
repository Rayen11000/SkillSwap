# SwapSkills

## What it does
The two sides of a swap: skills the partner teaches you (solid chips) and skills you teach them (dashed chips).

## Props
| Name | Type | Description |
|---|---|---|
| `theyTeachMe` | string[] | Skill ids |
| `iTeachThem` | string[] | Skill ids |
| `skills` | skill[] | All skills |
| `partnerName` | string | First name used in the label |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parents: `MatchCard`, `ProfilePage`. Children: `SkillChip`.

## Notes / future backend changes
- Inputs come from `calculateMatchScore`.
- Takes `partner` (user) instead of `partnerName`: shows the partner's language and level for each skill.
