# LikesList

## What it does
Premium: people who liked you, with Like back / Pass.

## Props
| Name | Type | Description |
|---|---|---|
| `cards` | card[] | From `GET /api/swipes/likes` |
| `skills` | skill[] |  |
| `disabled` | boolean | While saving |
| `onSwipe` | `(card, liked) => Promise` |  |
| `onOpenProfile` | `(userId) => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `SwipePage`. Children: `Avatar`, `SwapSkills`, `StatusBadge`.

## Notes / future backend changes
None.
