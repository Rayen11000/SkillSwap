# PricingPage

## What it does
Free and Premium side by side, plus the way to upgrade the server offers: Stripe (test mode), demo upgrade (clearly labelled, nothing charged), or none.

## Props
| Name | Type | Description |
|---|---|---|
| `plan` | object | From `GET /api/plan` |
| `onCheckout` | `() => Promise` | Goes to Stripe |
| `onDemoUpgrade` | `() => Promise` |  |
| `onOpenSettings` | `() => void` |  |
| `onBack` | `() => void` |  |

## State (`useState`)
- `busy`.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: `PageHeader`.

## Notes / future backend changes
- Limits and price come from the server (`src/plans.js`).
- Comparison rows include undo (`limits.undos` a day free, unlimited Premium) and "See who you passed on" (Premium).
