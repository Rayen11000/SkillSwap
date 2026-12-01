# AuthPage

## What it does
The screen shown when nobody is logged in. Left: the SkillSwap pitch and three steps. Right: a card that switches between **Log in** and **Create your account**. In development it also shows a **Quick access** button ("Continue as Nour Haddad") that logs straight into the demo account. Rendered by `App` instead of the normal pages when `phase === "guest"`.

## Props
| Name | Type | Description |
|---|---|---|
| `quickLogin` | `{ name, photo } \| null` | Demo account for Quick access; `null` hides the button (from `GET /api/auth/options`) |
| `onLogIn` | `({ email, password }) => Promise` | Log in; a rejected promise's message is shown on the form |
| `onSignUp` | `({ name, email, password, photoFile }) => Promise` | Create an account, log in, then upload the photo if one was chosen |
| `onQuickLogIn` | `() => Promise` | Log in as the Quick access account |

## State (`useState`)
- `mode` (`"login" | "signup"`) — which form is shown.
- `form` (`{ name, email, password }`) — field values (password is cleared when switching mode).
- `photoFile` (File \| null) — optional sign-up photo.
- `errors` (object) — field errors from `validateLogin` / `validateSignup`.
- `formError` (string) — message from the server (wrong password, email taken, too many attempts…).
- `submitting` (boolean) — disables the buttons while a request is in flight.
- `showPassword` (boolean) — eye button toggles the password field between hidden and visible.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None. Uses `validateLogin`, `validateSignup` from `utils/userUtils.js`.

## Parent and children
Parent: `App`. Children: `Avatar`, `PhotoField`.

## Notes / future backend changes
- Inputs use `autocomplete` (`email`, `current-password`, `new-password`, `name`) so password managers work.
- The server gives the same message for an unknown email and a wrong password, on purpose.
- On success App replaces this page, so the component doesn't reset its own state.
- Later: "Forgot password?" (needs an email service) and email verification.
- `quickAdmin` shows a second Quick access button; `onQuickLogIn(as)` takes `"user"` or `"admin"`.
- Mode `"forgot"` shows ForgotPasswordForm (`onForgot`).
