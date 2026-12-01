# PhotoField

## What it does
Choose, preview, change or remove a profile photo, with an optional "Use a link instead". Uploads nothing itself: the parent keeps the chosen file and sends it when its form is saved. Used at sign-up and in the profile form.

## Props
| Name | Type | Description |
|---|---|---|
| `photo` | string | Saved photo: uploaded path (`/uploads/...`) or link. Default `""` |
| `file` | File \| null | Newly chosen file; wins over `photo` |
| `name` | string | For the initials fallback |
| `error` | string | Message for the photo link, from `validateProfile` |
| `onPhotoChange` | `(photo) => void` | Link typed, or photo removed. Not needed at sign-up |
| `onFileChange` | `(file \| null) => void` | File chosen or removed |
| `allowLink` | boolean | Show "Use a link instead". Default `false` |

## State (`useState`)
- `preview` (string) — local object URL of the chosen file.
- `fileError` (string) — wrong type or over 5 MB.
- `showLink` (boolean) — the link input is open.

## Side effects (`useEffect`)
- On `file` change: creates the preview URL and releases the previous one.

## Data from `data.js`
None. Uses `validatePhotoFile`, `isUploadedPhoto` from `utils/userUtils.js`.

## Parent and children
Parents: `ProfileEditForm`, `AuthPage`. Children: `Avatar`.

## Notes / future backend changes
- The server checks everything again (`server/src/upload.js`) and crops to 400×400 webp.
- The file input sits inside its label button, so no ref is needed.
