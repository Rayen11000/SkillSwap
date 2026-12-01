# MatchScreen

## What it does
"It's a match!" with Send swap request / Keep swiping.

## Props
| Name | Type | Description |
|---|---|---|
| `card` | card | The person matched with |
| `currentUser` | user |  |
| `skills` | skill[] |  |
| `onSendRequest` | `(userId) => void` |  |
| `onKeepSwiping` | `() => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `SwipePage`. Children: `Avatar`, `SwapSkills`.

## Notes / future backend changes
None.
- `onMessage(userId)` opens the chat.
