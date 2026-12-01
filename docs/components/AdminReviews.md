# AdminReviews

## What it does
Every review, newest first, with delete.

## Props
| Name | Type | Description |
|---|---|---|
| `adminApi` | object of async functions | Admin API calls from App; they reject with a message |
| `onAction` | `(action, doneText, reload) => Promise` | Runs an action, shows a toast, refreshes list and numbers |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `AdminPage`. Children: `PagedList`, `ConfirmButton`, `RatingStars`.

## Notes / future backend changes
- The deleted text stays in the admin log.
