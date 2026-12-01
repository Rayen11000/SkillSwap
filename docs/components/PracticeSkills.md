# PracticeSkills

## What it does
The skills two people are both learning, with each one's level. Used on practice cards and other users' profiles.

## Props
| Name | Type | Description |
|---|---|---|
| `shared` | `{ skillId, language, myLevel, theirLevel }[]` | From `GET /api/practice` |
| `skills` | skill[] | Catalogue |
| `partnerName` | string | First name |

## State (`useState`)
None.

## Side effects (`useEffect`)
None.

## Data from `data.js`
None.

## Parent and children
Parents: `PracticeCard`, `ProfilePage`. Children: `SkillChip`.

## Notes / future backend changes
None.
