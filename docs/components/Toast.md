# Toast

## What it does
Dark message pinned to the bottom of the screen: a confirmation ("Request sent", "Session scheduled"...) or an error from the server (alert icon). Hides after 4 seconds or on the close button.

## Props
| Name | Type | Description |
|---|---|---|
| `notice` | `{ id, text, tone: "success" \| "error" } \| null` | Message to show; a new `id` restarts the timer |
| `onDismiss` | `() => void` | Clear the notice |

## State (`useState`)
None.

## Side effects (`useEffect`)
- When `notice` changes: start a 4s timer that calls `onDismiss`; cleared on cleanup. `onDismiss` is left out of the dependency list on purpose (it's a new function on every App render and would restart the timer).

## Data from `data.js`
None.

## Parent and children
Parent: `App`. Children: none.

## Notes / future backend changes
- Uses `role="status"` (errors use `role="alert"`) so screen readers announce it.
