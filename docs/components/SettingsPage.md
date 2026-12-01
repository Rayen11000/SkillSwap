# SettingsPage

## What it does
Account settings: the people you blocked, with unblock. Opened from your own profile.

## Props
| Name | Type | Description |
|---|---|---|
| `blocks` | `{ id, name, photo, blockedAt }[]` |  |
| `onUnblock` | `(person) => Promise` |  |
| `onBack` | `() => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: `PageHeader`, `Avatar`, `ConfirmButton`.

## Notes / future backend changes
- Later: plan, email, password.
- Shows PlanCard (not for admins).
