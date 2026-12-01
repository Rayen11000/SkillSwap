# SkillChip

## What it does
One skill tag. `teach` chips have a solid outline, `learn` chips a dashed one. With `onToggle` it renders as a toggle button (selected = accent tint + check).

## Props
| Name | Type | Description |
|---|---|---|
| `skill` | object (skill) | `{ id, name, category }` |
| `variant` | `"teach" \| "learn"` | Outline style. Default `"teach"` |
| `selected` | boolean | Toggle state (`aria-pressed`) |
| `disabled` | boolean | Greyed out, not clickable |
| `onToggle` | `(skillId) => void` | Optional. Makes the chip a button |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `SkillList`, `SkillPicker`, `SwapSkills`. Children: none.

## Notes / future backend changes
- Will be reused on match cards (Feature 2) to highlight overlapping skills.
- Shows the skill's `language` and `level` when present (read-only chips).
