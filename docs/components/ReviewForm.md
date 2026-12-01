# ReviewForm

## What it does
Feature 5. Rate the partner 1–5 stars and write a short review (max 280) after a session. Opens inside the session's card.

## Props
| Name | Type | Description |
|---|---|---|
| `sessionId` | string | Used for unique input ids |
| `partnerName` | string |  |
| `onSubmit` | `({ rating, comment }) => void` |  |
| `onCancel` | `() => void` |  |

## State (`useState`)
- `draft` (object) — rating, comment.
- `errors` (object) — from `validateReview`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `SessionsPage` (rendered inside `SessionCard`). Children: `StarInput`.

## Notes / future backend changes
- Later: POST /api/reviews. App ignores a second review for the same session.
