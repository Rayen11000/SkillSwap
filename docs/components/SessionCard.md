# SessionCard

## What it does
One session in a list: date block, partner, skills, time, place or join link, and the next action: Mark as done (upcoming, date reached), Leave a review (past, not reviewed), or your given rating.

## Props
| Name | Type | Description |
|---|---|---|
| `session` | object (session) |  |
| `partner` | object (user) |  |
| `iTeach` | object (skill) |  |
| `iLearn` | object (skill) |  |
| `canComplete` | boolean | Show Mark as done |
| `myReview` | review \| null | Your review of this session |
| `isReviewing` | boolean | Review form is open |
| `onComplete` | `(id) => void` |  |
| `onStartReview` | `(id) => void` |  |
| `onOpenProfile` | `(userId) => void` |  |
| `children` | node | Slot for the ReviewForm |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `SessionsPage`. Children: `Avatar`, `RatingStars`, `ReviewForm` (via children).

## Notes / future backend changes
- No status badge: the Upcoming / Past headings already say it.
- Practice sessions show a Practice badge and "Practise X together".
- `actions` goes under the details. Cancelled sessions show who cancelled and why.
