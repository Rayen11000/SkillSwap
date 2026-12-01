# SkillDetails

## What it does
Language and level selects for each chosen skill, under the chips of a SkillPicker. Shows nothing when no skill is chosen.

## Props
| Name | Type | Description |
|---|---|---|
| `chosen` | `{ id, name, language, level }[]` | Chosen skills |
| `languages` | string[] | From `GET /api/skill-options` |
| `levels` | string[] | From `GET /api/skill-options` |
| `variant` | `"teach" \| "learn"` | Level label and input ids |
| `onChange` | `(skillId, field, value) => void` | field is `"language"` or `"level"` |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None. Uses `formatLevel` from `utils/userUtils.js`.

## Parent and children
Parents: `SkillPicker`. Children: none.

## Notes / future backend changes
- Language is the one the session is held in.
