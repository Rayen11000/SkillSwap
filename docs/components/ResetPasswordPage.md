# ResetPasswordPage

## What it does
Choose a new password, opened from the link in a reset email.

## Props
| Name | Type | Description |
|---|---|---|
| `onReset` | `(password) => Promise` | Rejects with a message |
| `onCancel` | `() => void` |  |

## State (`useState`)
- `password`, `again`, `errors`, `saving`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: none.

## Notes / future backend changes
- The token stays in App and never in the address bar.
