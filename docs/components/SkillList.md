# SkillList

## What it does
Read-only titled list of skill chips ("Can teach" / "Wants to learn") with an empty state. Used on `ProfilePage`.

## Props
| Name | Type | Description |
|---|---|---|
| `title` | string | Heading |
| `skills` | skill[] | Skills to show |
| `variant` | `"teach" \| "learn"` | Passed to each chip |
| `emptyText` | string | Shown when `skills` is empty |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `ProfilePage`. Children: `SkillChip`.

## Notes / future backend changes
- Likely reused on match cards.
- Skills come from `getSkillsFromEntries`, so chips show language and level.
