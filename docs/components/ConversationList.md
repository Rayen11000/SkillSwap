# ConversationList

## What it does
Everyone you can chat with, latest conversation first, with unread counts.

## Props
| Name | Type | Description |
|---|---|---|
| `chats` | chat[] |  |
| `activeId` | string \| null |  |
| `currentUserId` | string | For "You: …" |
| `onOpen` | `(userId) => void` |  |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `ChatPage`. Children: `Avatar`.

## Notes / future backend changes
None.
