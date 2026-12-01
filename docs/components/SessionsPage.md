# SessionsPage

## What it does
Features 4 and 5. "Ready to schedule" list (accepted requests with no upcoming session), the scheduler when one is picked, Upcoming sessions (soonest first) and Past sessions (latest first) with review actions.

## Props
| Name | Type | Description |
|---|---|---|
| `sessions` | session[] |  |
| `requests` | request[] |  |
| `reviews` | review[] |  |
| `users` | user[] |  |
| `skills` | skill[] |  |
| `currentUserId` | string |  |
| `schedulingRequestId` | string \| null | Opens the scheduler |
| `onStartScheduling` | `(requestId) => void` |  |
| `onCancelScheduling` | `() => void` |  |
| `onSchedule` | `(draft) => void` |  |
| `onComplete` | `(sessionId) => void` |  |
| `onSubmitReview` | `({ sessionId, revieweeId, rating, comment }) => Promise<boolean>` | The form closes only on `true` |
| `onOpenProfile` | `(userId) => void` |  |

## State (`useState`)
- `reviewingSessionId` (string | null) — which session's review form is open.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly; `exchangeUtils` (sessions, scheduling, reviews, today).

## Parent and children
Parent: `App`. Children: `PageHeader`, `Avatar`, `SessionScheduler`, `SessionCard`, `ReviewForm`.

## Notes / future backend changes
- "Today" is the real current date (`getTodayISO`).
- Later: GET /api/sessions?user=me.
- Wording follows the request's `type` (swap or practice).
- Ignores sessions whose partner isn't visible (blocked or banned).
- Upcoming sessions have SessionActions and can be edited in place; cancelled ones show under Past.
