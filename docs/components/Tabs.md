# Tabs

## What it does
Click-only tab bar with counts and a sliding underline (240ms). Used for Received / Sent on the requests dashboard.

## Props
| Name | Type | Description |
|---|---|---|
| `tabs` | `{ id, label, count? }[]` | Tabs to show |
| `active` | string | Selected tab id |
| `onChange` | `(id) => void` | Tab clicked |
| `label` | string | Accessible name for the tab list |

## State (`useState`)
None (controlled).

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parent: `RequestsPage`. Children: none.

## Notes / future backend changes
- Tab buttons get ids `tab-<id>` so the panel can reference them.
- A tab can be `locked` (shows a lock).
