# SwipeCard

## What it does
One person in the deck, draggable with framer-motion.

## Props
| Name | Type | Description |
|---|---|---|
| `card` | `{ user, theyTeachMe, iTeachThem, rating }` |  |
| `skills` | skill[] |  |
| `direction` | `"left" \| "right"` | Where the previous card left |
| `disabled` | boolean | No dragging while saving |
| `onSwipe` | `(liked) => void` |  |
| `onOpenProfile` | `(userId) => void` |  |
| `onReport` | `(user) => void` |  |

## State (`useState`)
- `offset` (px dragged, for the Like / Pass stamp).

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `SwipePage`. Children: `Avatar`, `RatingStars`, `SwapSkills`.

## Notes / future backend changes
- Vertical touch still scrolls (`touch-action: pan-y`).
- Shows a Premium badge when `user.premium`.
- `badges` (ids) shows a BadgeList.
