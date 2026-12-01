# HomePage

## What it does
Landing page: hero with the pitch, real counts and two actions; a live frame with your top 2 matches (real MatchCards); "How a swap works" in four rows; a dark band with the best recent review; footer.

## Props
| Name | Type | Description |
|---|---|---|
| `users` | user[] |  |
| `skills` | skill[] |  |
| `reviews` | review[] |  |
| `requests` | request[] |  |
| `currentUserId` | string |  |
| `onNavigate` | `(pageId) => void` |  |
| `onOpenProfile` | `(userId) => void` |  |
| `onRequest` | `(userId) => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None (the hero entrance is a CSS animation, off with reduced motion).

## Data from `data.js`
None directly; `getMatchesForUser`, `getLatestRequestBetween`, `getUserById`.

## Parent and children
Parent: `App`. Children: `MatchCard`, `Avatar`, `RatingStars`.

## Notes / future backend changes
- The four step texts are UI copy, not data, so they stay in the component.
- When auth exists, logged-out visitors would see a sign-up version of this page.
- Passes `onReport` to the cards.
- `matches` (cards from the API) replaces computing them here.
- `badges`: ids per user.
