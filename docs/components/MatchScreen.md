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
| `onKeepSwiping` | `() => void` | Closes the screen |
| `onMessage` | `(userId) => void` | Opens the chat |
| `keepLabel` | string | Text of the close button (default "Keep swiping"; PassedPage uses "Back to Passed") |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `SwipePage`, `PassedPage`. Children: `Avatar`, `SwapSkills`.

## Notes / future backend changes
None.
- `onMessage(userId)` opens the chat.
