# ConfirmButton

## What it does
A button that asks before acting, optionally with a reason.

## Props
| Name | Type | Description |
|---|---|---|
| `label` | string | Button text |
| `question` | string | What is about to happen |
| `confirmLabel` | string |  |
| `reasonLabel` | string | Shows an optional reason input |
| `variant` | string | Button style. Default `"secondary"` |
| `onConfirm` | `(reason) => Promise \| void` |  |

## State (`useState`)
- `asking`, `reason`, `busy`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `ProfilePage`, `SettingsPage`, admin lists. Children: none.

## Notes / future backend changes
- Inline, not a modal (design rule).
- `reasonMax` (default 300). The first button says Back.
