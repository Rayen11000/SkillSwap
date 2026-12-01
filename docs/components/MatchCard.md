# MatchCard

## What it does
One suggested partner: avatar, name (opens profile), location, match score ("4 skills line up"), rating, the skills that line up both ways, request status, and Profile / Request swap actions.

## Props
| Name | Type | Description |
|---|---|---|
| `match` | object | From `getMatchesForUser`: `{ user, rating, score, theyTeachMe, iTeachThem }` |
| `skills` | skill[] | All skills |
| `requestStatus` | `null \| "pending" \| "accepted" \| "rejected"` | Latest request between you |
| `onOpenProfile` | `(userId) => void` | Open their profile |
| `onRequest` | `(userId) => void` | Open the request composer |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parents: `MatchesPage`, `HomePage`. Children: `Avatar`, `RatingStars`, `StatusBadge`, `SwapSkills`.

## Notes / future backend changes
- Request swap shows only when there's no request yet or the last one was declined.
- Later: matches from GET /api/users/:id/matches.
- Passes the partner user to SwapSkills. Ranking uses score, then fit (language and level), then rating.
- `onReport(user)` opens the report page (flag button).
- Shows a Premium badge when `user.premium`.
- `badges` (ids) shows a BadgeList.
