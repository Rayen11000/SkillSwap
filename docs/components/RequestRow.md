# RequestRow

## What it does
One request on the dashboard: partner, status, what you teach and learn, the message, date, and the actions that fit (Accept / Decline on received pending requests, Schedule session on accepted ones without an upcoming session).

## Props
| Name | Type | Description |
|---|---|---|
| `request` | object (request) |  |
| `partner` | object (user) | The other person |
| `iTeach` | object (skill) | From your point of view |
| `iLearn` | object (skill) |  |
| `direction` | `"received" \| "sent"` |  |
| `canSchedule` | boolean | Show Schedule session |
| `onAccept` | `(id) => void` |  |
| `onDecline` | `(id) => void` |  |
| `onSchedule` | `(id) => void` |  |
| `onOpenProfile` | `(userId) => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `RequestsPage`. Children: `Avatar`, `StatusBadge`.

## Notes / future backend changes
- None.
- Practice requests show a Practice badge and "Practise X together".
