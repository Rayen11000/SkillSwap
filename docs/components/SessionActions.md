# SessionActions

## What it does
Add to calendar, Edit, Cancel session for an upcoming session.

## Props
| Name | Type | Description |
|---|---|---|
| `session` | session |  |
| `partnerName` | string |  |
| `onAddToCalendar` | `(session) => void` |  |
| `onEdit` | `(sessionId) => void` |  |
| `onCancel` | `(reason) => Promise` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `SessionsPage`. Children: `ConfirmButton`.

## Notes / future backend changes
- The .ics file is built in `utils/calendarUtils.js` (local time, one hour).
