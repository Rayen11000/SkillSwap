# StatusBadge

## What it does
Pill showing a request status (pending / accepted / declined) or session status, with the colours from the design system's status table. Always a text label, never colour alone.

## Props
| Name | Type | Description |
|---|---|---|
| `status` | `"pending" \| "accepted" \| "rejected" \| "upcoming" \| "completed"` | What to show; `rejected` reads as "Declined" |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `MatchCard`, `RequestRow`, `ProfilePage`. Children: none.

## Notes / future backend changes
- Status values match `data.js` so API values can pass straight through.
- Also labels practices: `status="practice"`.
- Also report statuses, `banned` and `admin`.
- Also `premium` and `free`.
- Also `cancelled` and `unverified`.
