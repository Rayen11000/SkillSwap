# StarInput

## What it does
Pick a rating from 1 to 5 stars. Radio inputs under the hood; hovering previews the rating with a word (Poor ... Excellent).

## Props
| Name | Type | Description |
|---|---|---|
| `name` | string | Radio group name (unique per form) |
| `value` | number | Current rating, 0 = none |
| `onChange` | `(n) => void` | Rating picked |
| `error` | string | Validation message |

## State (`useState`)
- `hovered` (number) — star under the pointer, for the preview.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parent: `ReviewForm`. Children: lucide `Star` icons.

## Notes / future backend changes
- None.
