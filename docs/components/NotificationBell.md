# NotificationBell

## What it does
Bell with the unread count and a dropdown of the latest notifications.

## Props
| Name | Type | Description |
|---|---|---|
| `notifications` | `{ items, unread }` | From `GET /api/notifications` |
| `onOpen` | `(item) => void` | Marks as read and goes there |
| `onRead` | `(item) => void` |  |
| `onReadAll` | `() => void` |  |

## State (`useState`)
- `open`.

## Side effects (`useEffect`)
- While open: closes on Escape or a click elsewhere.

## Data from `data.js`
None.

## Parent and children
Parents: `NavBar`. Children: `Avatar`.

## Notes / future backend changes
None.
