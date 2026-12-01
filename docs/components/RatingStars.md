# RatingStars

## What it does
Five stars (rounded to the nearest whole star) plus the numeric rating and optional review count. Shows "No reviews yet" when `average` is null. Used in `ProfileHeader` and `ReviewList`.

## Props
| Name | Type | Description |
|---|---|---|
| `average` | number \| null | Rating 1–5, or null |
| `count` | number | Number of reviews |
| `size` | `"sm" \| "lg"` | 16 / 20px stars. Default `"sm"` |
| `showCount` | boolean | Show "(n reviews)". Default true |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly (average comes from `getAverageRating`).

## Parent and children
Parents: `ProfileHeader`, `ReviewList`, `MatchCard`, `RequestPage`, `SessionCard`, `HomePage`. Children: lucide `Star` icons.

## Notes / future backend changes
- Will appear on match cards (Feature 2). Later the average may come precomputed from the API.
