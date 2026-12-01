# ProfilePage

## What it does
Page showing any user's profile. Own profile: edit mode. A brand-new account (no skills to teach or learn yet) opens straight in edit mode with a "Welcome to SkillSwap" note asking for skills. Someone else's: a "Your swap with X" card (skills that line up, request status) and a Request swap button when allowed. Always: about, skills, received reviews.

## Props
| Name | Type | Description |
|---|---|---|
| `user` | object (user) | Profile to show |
| `currentUser` | object (user) | Logged-in user |
| `users` | user[] | For reviewer lookup |
| `skills` | skill[] | All skills |
| `categories` | string[] | Skill categories |
| `reviews` | review[] | All reviews |
| `requests` | request[] | All requests (for status / can request) |
| `onSaveProfile` | `(user, photoFile) => Promise<boolean>` | Save edits; the form closes only on `true` |
| `onOpenProfile` | `(userId) => void` | Open another profile |
| `onRequest` | `(userId) => void` | Open the request composer |
| `onBack` | `() => void` | Return to the previous page |

## State (`useState`)
- `isEditing` (boolean) — edit mode on/off. Starts on when it's your own profile and you have no skills yet (`needsSkills`).

## Side effects (`useEffect`)
- On `user.id` change: reset edit mode (on only if `needsSkills`).

## Data from `data.js`
None directly; uses `userUtils`, `calculateMatchScore`, `getLatestRequestBetween`.

## Parent and children
Parent: `App`. Children: `ProfileHeader`, `SwapSkills`, `StatusBadge`, `SkillList`, `ReviewList`, `ProfileEditForm`.

## Notes / future backend changes
- The saved confirmation moved to App's `Toast`.
- Later: GET /api/users/:id and /api/users/:id/reviews.
- Props `skillOptions`, `practicePartners`: other users' profiles show "Practise with …" and Request practice when possible.
- Others' profiles: Report user and Block (with a warning when `hasUpcomingSession`). Own profile: Settings (`onOpenSettings`). `isAdmin` hides edit, report and block.
- `onUpgrade` (free users, own profile) shows See Premium.
- `onOpenChat` (only when you may chat) shows Message.
- `badges`: ids per user.
