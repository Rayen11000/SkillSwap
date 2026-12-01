# ProfileEditForm

## What it does
Form to edit the logged-in user's name, location, photo link (with live avatar preview), bio (280 max) and both skill lists. Edits a local draft; nothing changes until "Save profile". Errors show under fields on submit only. Replaces the profile content in edit mode.

## Props
| Name | Type | Description |
|---|---|---|
| `user` | object (user) | Starting values |
| `skills` | skill[] | All skills |
| `categories` | string[] | Category order |
| `onSave` | `(updatedUser) => void` | Called with the full updated user after validation |
| `onCancel` | `() => void` | Leave edit mode without saving |

## State (`useState`)
- `draft` (object) — name, bio, photo, location, skillsToTeach, skillsToLearn.
- `errors` (object) — field → message, from `validateProfile`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `ProfilePage`. Children: `Avatar`, `SkillPicker`.

## Notes / future backend changes
- Validation lives in `utils/userUtils.js` (`validateProfile`) so the backend can reuse it.
- Later: save becomes `PUT /api/users/:id`; show server errors the same way; photo link may become an upload.
