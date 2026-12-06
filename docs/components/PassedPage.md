# PassedPage

## What it does
Premium page listing everyone you swiped left on, newest first: photo, name, the skills that line up both ways and when you passed. Each row has **Like** (counts as a right swipe; if they already liked you, the match screen opens) and **Return to deck** (the pass is deleted, so they come back in your deck). Free users see an `UpgradePrompt` instead of the list; the server refuses the routes too (403 `premium_required`).

Reached from the "Passed" link in the top nav (desktop) and the "People you passed" link under the swipe deck (all screen sizes).

## Props
| Name | Type | Description |
|---|---|---|
| `passedState` | object | `{ status: "idle" \| "loading" \| "ready" \| "error", error, items }`, kept in App. `items`: `[{ user, theyTeachMe, iTeachThem, passedAt }]` from `GET /api/swipes/passed` |
| `plan` | object | From `GET /api/plan`; only `plan.premium` is used (display only) |
| `matchedCard` | card \| null | Shows `MatchScreen` after a Like that made a match |
| `currentUser` | user | For the match screen |
| `skills` | skill[] | Skill names for `SwapSkills` |
| `onLoad` | `() => Promise` | GET the list |
| `onLike` | `(userId) => Promise` | POST `/api/swipes/passed/:userId/like` |
| `onReturn` | `(userId) => Promise` | POST `/api/swipes/passed/:userId/return` |
| `onCloseMatch` | `() => void` | Closes the match screen ("Back to Passed") |
| `onRequest` | `(userId) => void` | Opens the composer with source "swipe" (from the match screen) |
| `onOpenChat` | `(userId) => void` | Message button on the match screen |
| `onUpgrade` | `() => void` | Opens the pricing page |
| `onOpenProfile` | `(userId) => void` |  |
| `onBack` | `() => void` | Back to the previous page (Swipe by default) |

## State (`useState`)
- `busyId`: the user whose row action is being saved; all row buttons are disabled meanwhile.

## Side effects (`useEffect`)
- Loads the list when the page opens, and again when `plan.premium` turns true (after an upgrade).

## Data from `data.js`
None (the seed has passes for Nour and Tomás).

## Parent and children
Parents: `App`. Children: `PageHeader`, `Avatar`, `StatusBadge`, `SwapSkills`, `MatchScreen`, `UpgradePrompt`.

## Notes / future backend changes
- The server lists only passes on people you could swipe on right now: not blocked (either way), banned or admin, no open swap request, skills still lining up. Other passes stay saved but aren't shown.
- A Like from this list isn't undoable from the deck.
- Rows reuse the `admin-row` / `rows` styles of `LikesList`.
