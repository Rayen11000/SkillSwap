# SkillPicker

## What it does
Fieldset that lets the user toggle skills, grouped by category. Skills chosen in the other list are disabled (you can't teach and learn the same skill). Used twice in `ProfileEditForm`.

## Props
| Name | Type | Description |
|---|---|---|
| `legend` | string | Fieldset heading |
| `hint` | string | Helper text under the heading |
| `skills` | skill[] | All skills |
| `categories` | string[] | Category order |
| `selectedIds` | string[] | Currently chosen skill ids |
| `blockedIds` | string[] | Ids to disable. Default `[]` |
| `variant` | `"teach" \| "learn"` | Chip style |
| `error` | string | Validation message, shown under the groups |
| `onChange` | `(ids) => void` | New list of selected ids |

## State (`useState`)
None (controlled by `ProfileEditForm`).

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `ProfileEditForm`. Children: `SkillChip`.

## Notes / future backend changes
- With many more skills this may need a search box.
- Later: skills from `GET /api/skills`.
