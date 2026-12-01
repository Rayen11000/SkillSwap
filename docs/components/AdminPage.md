# AdminPage

## What it does
Admin dashboard: numbers, reports, users, reviews, action log. Shown only to admins, and the server checks every call.

## Props
| Name | Type | Description |
|---|---|---|
| `adminApi` | object of async functions | Admin API calls from App; they reject with a message |
| `reasons` | `{ value, label }[]` | Report reasons |
| `onNotice` | `(text, tone) => void` | Toast |

## State (`useState`)
- `tab`, `stats`, `statsError`, `statsVersion` (bumped to reload the numbers).

## Side effects (`useEffect`)
- Loads the numbers on start and after each action.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: `PageHeader`, `Tabs`, `AdminReports`, `AdminUsers`, `AdminReviews`, `AdminLogList`.

## Notes / future backend changes
- Premium numbers and grant/revoke arrive in Phase 5.
- Premium tile.
