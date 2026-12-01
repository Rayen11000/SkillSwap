# PracticeCard

## What it does
One practice partner: someone learning the same skill in the same language at a close level. Labelled "Practice" so it isn't confused with a swap. Used on the Practice partners tab.

## Props
| Name | Type | Description |
|---|---|---|
| `partner` | `{ user, rating, skills }` | From `joinPracticePartners` |
| `skills` | skill[] | Catalogue |
| `requestStatus` | string \| null | Latest practice request between the two |
| `onOpenProfile` | `(userId) => void` |  |
| `onRequest` | `(userId, "practice") => void` | Opens the composer |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `MatchesPage`. Children: `Avatar`, `RatingStars`, `StatusBadge`, `PracticeSkills`.

## Notes / future backend changes
- Partners are computed on the server (`GET /api/practice`).
- `onReport(user)` opens the report page (flag button).
- Shows a Premium badge when `user.premium`.
- `badges` (ids) shows a BadgeList.
