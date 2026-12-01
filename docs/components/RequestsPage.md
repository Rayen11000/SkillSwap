# RequestsPage

## What it does
Feature 3 dashboard. Counts by status (pending / accepted / declined), then Received and Sent tabs listing requests newest first.

## Props
| Name | Type | Description |
|---|---|---|
| `requests` | request[] |  |
| `sessions` | session[] | To know which accepted requests still need scheduling |
| `users` | user[] |  |
| `skills` | skill[] |  |
| `currentUserId` | string |  |
| `tab` | `"received" \| "sent"` | Controlled by App |
| `onTabChange` | `(tab) => void` |  |
| `onRespond` | `(id, status) => void` | Accept or decline |
| `onSchedule` | `(requestId) => void` | Open the scheduler |
| `onOpenProfile` | `(userId) => void` |  |
| `onFindMatches` | `() => void` |  |

## State (`useState`)
None (tab lives in App).

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly; `getRequestsForUser`, `countByStatus`, `getSwapSides`, `getRequestsToSchedule`.

## Parent and children
Parent: `App`. Children: `PageHeader`, `Tabs`, `RequestRow`.

## Notes / future backend changes
- Later: GET /api/requests?user=me.
- Ignores requests whose partner isn't visible (blocked or banned).
