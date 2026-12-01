# NavBar

## What it does
Fixed, opaque top bar: brand (goes to the landing page), page links with optional counts (pending requests, reviews due), the logged-in user (goes to their profile) and a **Log out** icon button. On every page once logged in (AuthPage has its own brand-only bar).

## Props
| Name | Type | Description |
|---|---|---|
| `currentUser` | object (user) | The logged-in user |
| `links` | `{ id, label, count? }[]` | Pages to show; count > 0 shows a green badge |
| `activePage` | string \| null | Current page id, marked `aria-current` |
| `onNavigate` | `(pageId) => void` | Link, brand or user clicked |
| `onLogOut` | `() => void` | Log out clicked |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None directly.

## Parent and children
Parent: `App`. Children: `Avatar`. Icon: `LogOut` (lucide-react).

## Notes / future backend changes
- Under 760px the brand name and the Profile link hide (the avatar still opens the profile).
- Later: a user menu (account settings, change password) could replace the single log-out button.
- `homePage` is where the brand goes (`"home"` or `"admin"`). On phones the links scroll sideways.
- Links have an `Icon`. Up to 760px wide they become a bottom icon bar (replaces the sideways scroll).
- Holds the NotificationBell. Links with `desktopOnly` (Profile) aren't in the phone bar: the avatar opens the profile.
