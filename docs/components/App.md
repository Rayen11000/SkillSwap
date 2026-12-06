# App

## What it does
Root component. On start asks the server who is logged in: nobody → shows `AuthPage`; logged in → loads all data from the API (`client/src/api.js`) into `useState`, decides which page to show, and holds every action that changes data. It is the only component that talks to the API. Shows a loading screen, or an error screen with **Try again**, until the data has arrived. Rendered by `main.jsx`.

## Props
None.

## State (`useState`)
- `phase` (`"checking" | "guest" | "loading" | "ready" | "error"`) — checking the login cookie, showing AuthPage, loading data, showing the app, or the error screen.
- `loadError` (string), `reloadKey` (number, bumped by Try again).
- `authOptions` (`{ quickLogin }`) — from `GET /api/auth/options`, passed to AuthPage.
- `currentUserId` (string | null) — the logged-in account's id.
- `skills`, `skillCategories`, `users`, `requests`, `sessions`, `reviews` (arrays) — from the API; each handler calls the API and stores the saved record it returns.
- `activePage` (`"home" | "matches" | "profile" | "request" | "requests" | "sessions"`).
- `viewedUserId` (string) — whose profile is open.
- `previousPage` (string) — where Back buttons return to.
- `requestTargetId` (string | null) — partner on the request composer.
- `requestsTab` (`"received" | "sent"`) — kept here so sending a request can jump to the Sent tab.
- `schedulingRequestId` (string | null) — opens the scheduler on SessionsPage.
- `notice` (`{ id, text, tone } | null`) — message for the Toast; API errors show with `tone: "error"`.

## Side effects (`useEffect`)
- On start and when `reloadKey` changes: `api.getAccount()` + `api.getAuthOptions()`; if logged in, `enterApp(account)` runs `api.loadAll()` (categories, skills, users, requests, sessions, reviews in parallel); otherwise `phase = "guest"`. Ignores results if the effect was cleaned up.
- On page / viewed user change: scroll to top and set `document.title`.

## Data from `data.js`
None — `data.js` is now only seed data for the database. Data comes from the API.

## Parent and children
Parent: `main.jsx`. Children: `AuthPage`, `NavBar`, `HomePage`, `ProfilePage`, `MatchesPage`, `RequestPage`, `RequestsPage`, `SessionsPage`, `Toast`.

## Notes / future backend changes
- State-based navigation (React Router's API is hooks, which the rules forbid).
- Accounts: `handleLogIn` POST /api/auth/login · `handleSignUp` POST /api/auth/signup · `handleQuickLogIn` POST /api/auth/quick · `handleLogOut` POST /api/auth/logout. The first three return promises so AuthPage can show errors. `leaveApp()` clears the user's data and returns to AuthPage (also on any 401, e.g. an expired login).
- A new account without skills lands on its own profile (edit mode) instead of the home page.
- Handler → endpoint: `handleSaveProfile` PUT /api/users/:id (+ POST /api/users/:id/photo) · `handleSendRequest` POST /api/requests · `handleRespondToRequest` PATCH /api/requests/:id · `handleScheduleSession` POST /api/sessions · `handleCompleteSession` PATCH /api/sessions/:id · `handleSubmitReview` POST /api/reviews. See `docs/backend.md`.
- State is updated only after the server confirms, using the record it returns (server ids, server timestamps).
- Profile and review forms close only when the save succeeded; errors show in the Toast.
- Sign-up creates the account first, then uploads the photo; a failed photo never blocks the account.
- State added: `skillOptions`, `practicePartners` (GET /api/practice, reloaded after saving the profile), `requestType`, `matchesTab`. `startRequest(userId, type)`.
- Also holds `isAdmin` (display only), `blocks`, `reportReasons`, `reportTarget`; `handleBlock` / `handleUnblock` reload everything; `adminApi` is passed to AdminPage. Admins land on the dashboard.
- Swiping: `swipeState`, `matchedCard`, `requestSource`; handlers `handleLoadSwipes`, `handleSwipe` (card leaves at once, returns if saving fails), `handleUndoSwipe` (stores the returned `undosLeft` in `plan`). `rememberUsers` adds deck people to `users`.
- Passed list (Premium): `passedState`; handlers `handleLoadPassed`, `handleLikePassed` (opens the match screen on a match), `handleReturnPassed`. `goTo` closes the match screen when the page changes. Nav link "Passed" is desktop-only; phones reach it from the Swipe page.
- Plans: `plan` (GET /api/plan, display only), `matches` (GET /api/matches); `changePlan` for upgrade / cancel / resume / boost, `handleCheckout`, `handleFilterMatches`, `refreshPlan` (also after a `premium_required` or `limit_reached` error). Handles the return from Stripe (`?checkout=`).
- Chat and notifications: `chats`, `thread`, `notifications`, `pageVisible`. A socket is open while logged in (`connectSocket`); its events only refresh data. A chat counts as read only while it's really on screen (`viewedChatId`).
- Email links (`#verify=`, `#reset=`) are read once and removed from the address bar. `account` (own email, emailVerified), `badges`, `resetToken`; `handleEditSession`, `handleCancelSession`, `handleSearch`, `handleResetPassword`, `handleResendEmail`.
