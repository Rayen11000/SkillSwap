# AdminUsers

## What it does
Search users by name or email; ban, unban, remove photo.

## Props
| Name | Type | Description |
|---|---|---|
| `adminApi` | object of async functions | Admin API calls from App; they reject with a message |
| `onAction` | `(action, doneText, reload) => Promise` | Runs an action, shows a toast, refreshes list and numbers |

## State (`useState`)
- `text` (typed), `search` (sent).

## Side effects (`useEffect`)
- Copies `text` to `search` 300 ms after typing stops.

## Data from `data.js`
None.

## Parent and children
Parents: `AdminPage`. Children: `PagedList`, `ConfirmButton`, `StatusBadge`, `Avatar`.

## Notes / future backend changes
- Other admins have no actions.
- Grant / revoke Premium.
- Shows who hasn't confirmed their email.
