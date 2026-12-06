# SwipePage

## What it does
Swipe deck (right = like, left = pass; drag, buttons or arrow keys), the match screen, and the Mutual likes / Likes you (Premium) tabs. Under the deck: the undo button and a link to the Passed list.

Undo: free users get 1 a day (UTC midnight reset), Premium unlimited. When the free undo is used, the button shows a lock; clicking it shows an `UpgradePrompt`. The server enforces the limit (429 `limit_reached`).

## Props
| Name | Type | Description |
|---|---|---|
| `swipeState` | object | `{ status, error, cards, hasMore, canUndo, mutualLikes, likes }`, kept in App |
| `matchedCard` | card \| null | Shows MatchScreen |
| `plan` | object | From `GET /api/plan`: `premium`, `swipesLeft`, `undosLeft` (null = no limit), `limits` |
| `currentUser` | user |  |
| `skills` | skill[] |  |
| `badges` | object | Badge ids per user |
| `requests` | request[] | Status of each mutual like |
| `onLoad` | `() => Promise` | GET deck, mutual likes (and likes for Premium) |
| `onSwipe` | `(card, liked) => Promise` |  |
| `onUndo` | `() => Promise` |  |
| `onCloseMatch` | `() => void` |  |
| `onRequest` | `(userId) => void` | Opens the composer with source "swipe" |
| `onOpenChat` | `(userId) => void` | Message on mutual likes and the match screen |
| `onUpgrade` | `() => void` | Opens the pricing page |
| `onOpenPassed` | `() => void` | Opens the Passed page (locked page for free users) |
| `onOpenProfile` | `(userId) => void` |  |
| `onReport` | `(user) => void` |  |

## State (`useState`)
- `tab`, `direction` (where the last card left), `busy` (a swipe or undo is being saved), `showUndoPrompt` (the locked undo button was clicked).

## Side effects (`useEffect`)
- Loads on open; loads more when the deck runs out and the server has more; arrow-key listener.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: `PageHeader`, `Tabs`, `SwipeCard`, `MatchScreen`, `LikesList`, `UpgradePrompt`, `Avatar`, `StatusBadge`.

## Notes / future backend changes
- The undo button's label says how many free undos are left ("1 free today") or that it's used.
