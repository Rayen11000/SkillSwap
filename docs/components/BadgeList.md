# BadgeList

## What it does
Badges someone earned (Premium is a StatusBadge).

## Props
| Name | Type | Description |
|---|---|---|
| `ids` | string[] | From `GET /api/users/badges` |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `ProfileHeader`, `MatchCard`, `PracticeCard`, `SwipeCard`, `SearchResults`. Children: none.

## Notes / future backend changes
- Rules are on the server (`src/badges.js`).
