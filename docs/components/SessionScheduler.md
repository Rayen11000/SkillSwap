# SessionScheduler

## What it does
Feature 4. Form to schedule a session for an accepted request: date (today or later), time, format (online / in person), then a meeting link or a meeting place.

## Props
| Name | Type | Description |
|---|---|---|
| `request` | object (request) |  |
| `partner` | object (user) |  |
| `iTeach` | object (skill) |  |
| `iLearn` | object (skill) |  |
| `todayISO` | string | `YYYY-MM-DD`, the earliest date allowed |
| `onSchedule` | `({ requestId, date, time, format, link, location }) => void` |  |
| `onCancel` | `() => void` |  |

## State (`useState`)
- `draft` (object) — date, time, format, link, location.
- `errors` (object) — from `validateSession`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `SessionsPage`. Children: `Avatar`, `ChoiceChips`.

## Notes / future backend changes
- Later: POST /api/sessions; possibly propose/confirm between both users.
- Wording follows `request.type`.
- `session` makes it an edit form (with an optional reason). The meeting link is optional: the server creates a Jitsi room.
