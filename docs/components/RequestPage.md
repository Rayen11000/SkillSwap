# RequestPage

## What it does
Feature 3. Compose an exchange request to one partner: choose the skill you'll teach and the one you'll learn (only skills that line up), write a message (max 300), then **Send request** shows a confirmation summary (skills both ways + message) with **Edit** and **Confirm and send**. Confirming sends the request; App then closes this page and shows a toast. Pre-selects a skill when there's only one option.

## Props
| Name | Type | Description |
|---|---|---|
| `currentUser` | object (user) |  |
| `partner` | object (user) | Who receives the request |
| `skills` | skill[] |  |
| `reviews` | review[] | For the partner's rating |
| `onSend` | `({ toUserId, skillOffered, skillWanted, message }) => void` |  |
| `onCancel` | `() => void` | Go back |

## State (`useState`)
- `draft` (object) — skillOffered, skillWanted, message.
- `errors` (object) — from `validateRequest`.
- `confirming` (boolean) — true after a valid first submit; shows the confirmation summary instead of the inputs.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `App`. Children: `Avatar`, `RatingStars`, `ChoiceChips`.

## Notes / future backend changes
- Later: POST /api/requests. After sending, App returns to the page the user came from (Matches, Profile or Home) and shows a "Request sent" toast; the Requests tab is pre-set to Sent.
- The confirmation is inline (not a modal), per the Taste Skill rule against modals for forms.
- Props `type` (`"swap" \| "practice"`) and `practiceSkills`: a practice picks one shared skill, sent as both `skillOffered` and `skillWanted`.
- `plan` and `onUpgrade`: shows swap requests left today, and a prompt at the limit.
