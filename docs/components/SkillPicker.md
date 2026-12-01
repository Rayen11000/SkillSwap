# SkillPicker

## What it does
Fieldset that lets the user toggle skills, grouped by category, then set the session language and level of each chosen one. Skills chosen in the other list are disabled (you can't teach and learn the same skill). Used twice in `ProfileEditForm`.

## Props
| Name | Type | Description |
|---|---|---|
| `legend` | string | Fieldset heading |
| `hint` | string | Helper text under the heading |
| `skills` | skill[] | All skills |
| `categories` | string[] | Category order |
| `skillOptions` | `{ languages, levels }` | Choices for the selects |
| `entries` | `{ skillId, language, level }[]` | Currently chosen skills |
| `blockedIds` | string[] | Ids to disable. Default `[]` |
| `variant` | `"teach" \| "learn"` | Chip style |
| `error` | string | Validation message, shown under the groups |
| `onChange` | `(entries) => void` | New list |

## State (`useState`)
None (controlled by `ProfileEditForm`).

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `ProfileEditForm`. Children: `SkillChip`, `SkillDetails`.

## Notes / future backend changes
- With many more skills this may need a search box.
- Later: skills from `GET /api/skills`.
