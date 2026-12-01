# ForgotPasswordForm

## What it does
Asks for a reset link. Same answer whether or not the account exists.

## Props
| Name | Type | Description |
|---|---|---|
| `startEmail` | string | From the login form |
| `onForgot` | `(email) => Promise` |  |
| `onBack` | `() => void` |  |

## State (`useState`)
- `email`, `error`, `sending`, `sent`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `AuthPage`. Children: none.

## Notes / future backend changes
None.
