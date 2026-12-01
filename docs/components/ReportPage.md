# ReportPage

## What it does
Report a user to the admins: reason + description. Opened from match cards, practice cards and profiles.

## Props
| Name | Type | Description |
|---|---|---|
| `user` | `{ id, name, photo }` | Who is reported |
| `reasons` | `{ value, label }[]` | From `GET /api/report-reasons` |
| `onSend` | `(draft) => Promise<boolean>` | `true` when sent; the form stays open otherwise |
| `onCancel` | `() => void` |  |

## State (`useState`)
- `draft` (`{ reason, description }`), `errors`, `sending`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: `Avatar`, `ChoiceChips`.

## Notes / future backend changes
- One open report per person.
