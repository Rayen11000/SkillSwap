# PlanCard

## What it does
Settings: your plan, what's left today, cancel / keep Premium, weekly boost.

## Props
| Name | Type | Description |
|---|---|---|
| `plan` | object | From `GET /api/plan` |
| `onUpgrade` | `() => void` |  |
| `onCancel` | `() => Promise` |  |
| `onResume` | `() => void` |  |
| `onBoost` | `() => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `SettingsPage`. Children: `ConfirmButton`, `StatusBadge`.

## Notes / future backend changes
None.
