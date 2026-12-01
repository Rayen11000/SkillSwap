# MatchesPage

## What it does
Feature 2. All mutual matches for the current user in a 3-column grid, best first (score, then rating, then name), with a category filter.

## Props
| Name | Type | Description |
|---|---|---|
| `users` | user[] |  |
| `currentUserId` | string |  |
| `skills` | skill[] |  |
| `categories` | string[] |  |
| `reviews` | review[] | For ratings and tie-breaks |
| `requests` | request[] | For each card's status |
| `onOpenProfile` | `(userId) => void` |  |
| `onRequest` | `(userId) => void` |  |

## State (`useState`)
- `category` (string) — `"all"` or a category name.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly; `getMatchesForUser`, `filterMatchesByCategory`, `getLatestRequestBetween`.

## Parent and children
Parent: `App`. Children: `PageHeader`, `ChoiceChips`, `MatchCard`.

## Notes / future backend changes
- Only categories that appear in your matches are offered as filters.
- Later: server-side matching and pagination.
- Two tabs, `tab` / `onTabChange` (state in App): Swap partners and Practice partners (`practicePartners` from the API). The category filter works on both.
- Passes `onReport` to the cards.
- Matches come from the server (`matches`); `premium`, `skillOptions`, `onFilter`, `onUpgrade` drive the Premium filters. Practice is locked for free users.
- Searching (`onSearch`) replaces the tabs with SearchResults; the category and Premium filters still apply.
