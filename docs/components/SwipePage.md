# SwipePage

## What it does
Swipe deck (right = like, left = pass; drag, buttons or arrow keys), the match screen, and the Mutual likes tab.

## Props
| Name | Type | Description |
|---|---|---|
| `swipeState` | object | `{ status, error, cards, hasMore, canUndo, mutualLikes }`, kept in App |
| `matchedCard` | card \| null | Shows MatchScreen |
| `undoLocked` | boolean | Undo is shown with a lock (free plan, Phase 5) |
| `currentUser` | user |  |
| `skills` | skill[] |  |
| `requests` | request[] | Status of each mutual like |
| `onLoad` | `() => Promise` | GET deck and mutual likes |
| `onSwipe` | `(card, liked) => Promise` |  |
| `onUndo` | `() => Promise` |  |
| `onCloseMatch` | `() => void` |  |
| `onRequest` | `(userId) => void` | Opens the composer with source "swipe" |
| `onOpenProfile` | `(userId) => void` |  |
| `onReport` | `(user) => void` |  |

## State (`useState`)
- `tab`, `direction` (where the last card left), `busy` (a swipe or undo is being saved).

## Side effects (`useEffect`)
- Loads on open; loads more when the deck runs out and the server has more; arrow-key listener.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: `PageHeader`, `Tabs`, `SwipeCard`, `MatchScreen`, `Avatar`, `StatusBadge`.

## Notes / future backend changes
- TODO(Phase 5): pass `undoLocked` from the plan, daily limit.
- `plan` replaces `undoLocked`: swipes left today, locked undo and Likes you tab. `swipeState.likes` (Premium), `onUpgrade`.
- `onOpenChat`: Message on mutual likes and the match screen.
- `badges`: ids per user.
