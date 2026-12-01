# AdminReports

## What it does
Report queue by status, with resolve / dismiss.

## Props
| Name | Type | Description |
|---|---|---|
| `adminApi` | object of async functions | Admin API calls from App; they reject with a message |
| `reasons` | `{ value, label }[]` | Labels |
| `onAction` | `(action, doneText, reload) => Promise` | Runs an action, shows a toast, refreshes list and numbers |

## State (`useState`)
- `status` (`"open" \| "resolved" \| "dismissed"`).

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `AdminPage`. Children: `ChoiceChips`, `PagedList`, `ConfirmButton`, `StatusBadge`.

## Notes / future backend changes
- Resolving doesn't ban: that's a separate action on Users.
