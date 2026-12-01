# MessageThread

## What it does
One conversation: messages, older ones on request, read receipt on your last message, and the box to write in (Enter sends, Shift+Enter new line).

## Props
| Name | Type | Description |
|---|---|---|
| `partner` | user |  |
| `thread` | `{ status, error, messages, hasMore, partnerReadSeq }` |  |
| `currentUserId` | string |  |
| `onSend` | `(text) => Promise<boolean>` | The text stays if it fails |
| `onLoadOlder` | `() => Promise` |  |
| `onRetry` | `() => void` |  |
| `onOpenProfile` | `(userId) => void` |  |
| `onReport` | `(user) => void` |  |
| `onBack` | `() => void` | Phones |

## State (`useState`)
- `text`, `error`, `sending`, `loadingOlder`.

## Side effects (`useEffect`)
- Scrolls to the end when the last message changes (not when older ones load).

## Data from `data.js`
None.

## Parent and children
Parents: `ChatPage`. Children: `Avatar`.

## Notes / future backend changes
- Messages are plain text: React escapes them, line breaks come from CSS. Never use dangerouslySetInnerHTML here.
