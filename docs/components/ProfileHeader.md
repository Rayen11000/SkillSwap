# ProfileHeader

## What it does
Summary card for a profile: large avatar, name (page `h1`), rating, location, member-since date, teach/learn counts, and an action slot (Edit profile on your own, Request swap on others).

## Props
| Name | Type | Description |
|---|---|---|
| `user` | object (user) | Profile owner |
| `rating` | `{ average, count }` | From `getAverageRating` |
| `teachCount` | number | Skills they can teach |
| `learnCount` | number | Skills they want to learn |
| `children` | node | Action buttons; row hidden when empty |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `ProfilePage`. Children: `Avatar`, `RatingStars`, plus whatever buttons are passed in.

## Notes / future backend changes
- Changed in Feature 3: the edit-specific props were replaced by `children` so the page decides the action.
- Shows a Premium badge when `user.premium`.
- `badges` (ids) shows a BadgeList.
