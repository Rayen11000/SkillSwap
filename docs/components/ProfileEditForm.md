# ProfileEditForm

## What it does
Form to edit the logged-in user's name, location, photo (upload or link, with live preview), bio (280 max) and both skill lists. Edits a local draft; nothing changes until "Save profile". Errors show under fields on submit only. Replaces the profile content in edit mode.

## Props
| Name | Type | Description |
|---|---|---|
| `user` | object (user) | Starting values |
| `skills` | skill[] | All skills |
| `categories` | string[] | Category order |
| `onSave` | `(updatedUser, photoFile) => Promise<boolean>` | Called with the full updated user and the chosen photo file (or `null`) after validation |
| `onCancel` | `() => void` | Leave edit mode without saving |

## State (`useState`)
- `draft` (object) — name, bio, photo, location, skillsToTeach, skillsToLearn.
- `photoFile` (File \| null) — new photo, uploaded on save.
- `saving` (boolean) — disables Save while the request is in flight.
- `errors` (object) — field → message, from `validateProfile`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `ProfilePage`. Children: `PhotoField`, `SkillPicker`.

## Notes / future backend changes
- Validation lives in `utils/userUtils.js` (`validateProfile`) so the backend can reuse it.
- Saving calls `PUT /api/users/:id`, then `POST /api/users/:id/photo` when a file was chosen. The form stays open if either fails.
- `skillOptions` (`{ languages, levels }`) is passed to both pickers; `skillsToTeach` / `skillsToLearn` are entries `{ skillId, language, level }`.
