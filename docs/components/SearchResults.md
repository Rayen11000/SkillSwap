# SearchResults

## What it does
People found by skill; Request swap only where it works both ways.

## Props
| Name | Type | Description |
|---|---|---|
| `items` | `{ user, skillIds, theyTeachMe, iTeachThem, rating }[]` |  |
| `more` | boolean | More than 50 found |
| `skills` | skill[] |  |
| `badges` | object |  |
| `requests` | request[] |  |
| `currentUserId` | string |  |
| `onOpenProfile` | `(userId) => void` |  |
| `onRequest` | `(userId) => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `MatchesPage`. Children: `Avatar`, `BadgeList`, `RatingStars`, `SkillChip`, `StatusBadge`.

## Notes / future backend changes
None.
