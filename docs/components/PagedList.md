# PagedList

## What it does
Loads one page of a server list, with loading, error (Try again) and empty states and page buttons.

## Props
| Name | Type | Description |
|---|---|---|
| `listKey` | string | Changing it starts a new list at page 1 |
| `load` | `(page) => Promise<{ items, total, page, pages }>` |  |
| `renderItem` | `(item, reload) => <li>` |  |
| `emptyText` | string |  |
| `label` | string | Accessible name |

## State (`useState`)
- `position` (`{ key, page, version }`), `result`, `error`.

## Side effects (`useEffect`)
- Loads on key, page or version change; ignores late answers.

## Data from `data.js`
None.

## Parent and children
Parents: `AdminUsers`, `AdminReports`, `AdminReviews`, `AdminLogList`. Children: none.

## Notes / future backend changes
None.
