# Avatar

## What it does
Round user photo with a 1px ring, decorative (the name always appears next to it). Falls back to initials when the photo is missing or fails to load. Used across the app (nav, profiles, reviews, match cards, requests, sessions, landing).

## Props
| Name | Type | Description |
|---|---|---|
| `src` | string | Photo link, uploaded path or preview URL (may be empty) |
| `name` | string | Used for the initials fallback |
| `size` | `"sm" \| "md" \| "lg"` | 32 / 48 / 96px. Default `"md"` |

## State (`useState`)
- `failed` (boolean) — the image errored, show initials.

## Side effects (`useEffect`)
- On `src` change: reset `failed` so a new URL gets a chance (live preview in the edit form).

## Data from `data.js`
None.

## Parent and children
Parents: `NavBar`, `ProfileHeader`, `ReviewList`, `PhotoField`, `AuthPage`, `MatchCard`, `RequestPage`, `RequestRow`, `SessionScheduler`, `SessionCard`, `SessionsPage`, `HomePage`. Children: none.

## Notes / future backend changes
- Uploaded photos are paths like `/uploads/avatars/u1-1764590000000.webp` (forwarded by Vite in dev).
- Size `"xl"`: 160px (128 on phones), used on swipe cards.
