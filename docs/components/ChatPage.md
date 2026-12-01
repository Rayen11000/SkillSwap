# ChatPage

## What it does
Conversations and the open one. On phones one at a time.

## Props
| Name | Type | Description |
|---|---|---|
| `chats` | `{ partner, lastMessage, lastMessageAt, unread }[]` | From `GET /api/chat` |
| `thread` | object \| null | The open conversation, kept in App |
| `currentUserId` | string |  |
| `onOpenChat` | `(userId) => void` |  |
| `onCloseChat` | `() => void` |  |
| `onSend` | `(text) => Promise<boolean>` |  |
| `onLoadOlder` | `() => Promise` |  |
| `onOpenProfile` | `(userId) => void` |  |
| `onReport` | `(user) => void` |  |
| `onFindMatches` | `() => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `App`. Children: `PageHeader`, `ConversationList`, `MessageThread`.

## Notes / future backend changes
- A partner who blocks you disappears live.
