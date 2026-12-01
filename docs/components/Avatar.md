# Avatar

## What it does
Round user photo with a 1px ring, decorative (the name always appears next to it). Falls back to initials when the photo is missing or fails to load. Used across the app (nav, profiles, reviews, match cards, requests, sessions, landing).

## Props
| Name | Type | Description |
|---|---|---|
| `src` | string | Photo URL (may be empty) |
| `name` | string | Used for the initials fallback |
| `size` | `"sm" \| "md" \| "lg"` | 32 / 48 / 96px. Default `"md"` |

## State (`useState`)
- `failed` (boolean) — the image errored, show initials.

## Side effects (`useEffect`)
- On `src` change: reset `failed` so a new URL gets a chance (live preview in the edit form).

## Data from `data.js`
None.

## Parent and children
Parents: `NavBar`, `ProfileHeader`, `ReviewList`, `ProfileEditForm`, `MatchCard`, `RequestPage`, `RequestRow`, `SessionScheduler`, `SessionCard`, `SessionsPage`, `HomePage`. Children: none.

## Notes / future backend changes
- Later: photos uploaded to storage; `src` becomes the stored file URL.
