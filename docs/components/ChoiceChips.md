# ChoiceChips

## What it does
Single-choice group that looks like skill chips but uses real radio inputs (keyboard and screen-reader friendly). Used for the match category filter, choosing skills in a request, and session format.

## Props
| Name | Type | Description |
|---|---|---|
| `name` | string | Radio group name |
| `legend` | string | Group label |
| `options` | `{ value, label }[]` | Choices |
| `value` | string | Selected value |
| `onChange` | `(value) => void` | Selection changed |
| `variant` | `"teach" \| "learn"` | Chip outline style. Default `teach` |
| `error` | string | Validation message |
| `hideLegend` | boolean | Keep the legend for screen readers only |

## State (`useState`)
None (controlled).

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `MatchesPage`, `RequestPage`, `SessionScheduler`. Children: none.

## Notes / future backend changes
- Uses CSS `:has()` for the checked style.
