# ReviewList

## What it does
Reviews a user has received: reviewer avatar, name (button that opens their profile), date, stars and the quoted comment. Empty state when there are none. Used on `ProfilePage`.

## Props
| Name | Type | Description |
|---|---|---|
| `reviews` | review[] | Already filtered to the profile owner, newest first |
| `users` | user[] | To look up reviewers |
| `onOpenProfile` | `(userId) => void` | Open a reviewer's profile |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `ProfilePage`. Children: `Avatar`, `RatingStars`.

## Notes / future backend changes
- Read-only for now; writing reviews comes in Feature 5.
- Later: `GET /api/users/:id/reviews`.
