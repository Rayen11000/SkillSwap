# MatchFilters

## What it does
Premium filters on Matches: language and level of what they'd teach you, and location. Locked for free users.

## Props
| Name | Type | Description |
|---|---|---|
| `values` | `{ language, level, location }` |  |
| `languages` | string[] |  |
| `levels` | string[] |  |
| `locked` | boolean | Free plan |
| `onChange` | `(values) => void` |  |
| `onUpgrade` | `() => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `MatchesPage`. Children: none.

## Notes / future backend changes
- Filtering happens on the server (`GET /api/matches`).
