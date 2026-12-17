# SkillSwap — agent context

Read this file at the start of every task. Update **Progress** and **Decisions** at the end of every task.

## Project summary

SkillSwap is a web platform where people trade knowledge instead of paying for lessons. Each user lists skills they can teach and skills they want to learn. The platform suggests partners whose skills complement theirs, so both people teach and both learn. Users request exchanges, schedule sessions and rate each other.

### The 5 features (build in this order)

1. **User profiles** — name, bio, photo, skills to teach, skills to learn. Editable at any time.
2. **Skill matching** — suggest partners where each can teach something the other wants. Ranked by a match score counting overlap in both directions.
3. **Exchange requests** — send a request to a partner; receiver accepts or rejects. Status (pending / accepted / rejected) shown on a dashboard.
4. **Session scheduling** — after acceptance, pick date, time and format (online / in person). Upcoming and past sessions listed.
5. **Reviews and ratings** — after a session, rate the partner 1–5 stars with a short review. Ratings shown on profiles and match cards.

## Tech stack and phase

- Frontend: React (Vite)
- Backend: Express 5 (Node.js), in `server/`
- Database: MongoDB (Atlas) via Mongoose
- **Current phase: full stack.** The React app loads and saves everything through the API; `client/src/data.js` is seed data. Real accounts: sign up / log in / log out with hashed passwords and a JWT in an HttpOnly cookie, checked against sessions stored in MongoDB.

## Hard rules

1. **Hooks:** only `useState` and `useEffect`. No `useContext`, `useReducer`, `useMemo`, `useCallback`, `useRef`, custom hooks, Redux, Zustand or any state library. Share state by lifting it up and passing props.
2. **Data:** live data lives in MongoDB and reaches the client only through `client/src/api.js`, called only from `App`. Never hardcode data in components. Starter/demo data goes in `client/src/data.js` (loaded by `npm run seed`).
3. **Documentation:** every component gets `docs/components/<ComponentName>.md` covering: what it does and where it's used; props (name, type, description); state (`useState`) and effects (`useEffect`); data used from `data.js`; parent and child components; notes / future backend changes. Update the doc when the component changes. Keep `docs/README.md` listing every component with a one-line description.
4. **Agent context:** this file. `CLAUDE.md` is the handoff summary (rules, phases, run/seed/test, logins, open items) and imports this file with `@AGENTS.md`; keep both up to date.
5. **Backend:** every data change goes through an API endpoint that validates it server-side (`server/src/validation.js` mirrors the client validators — keep them in sync). Endpoints are documented in `docs/backend.md`; update it when routes change. Never commit `server/.env`.
6. **Design consistency:** every component follows `docs/design-system.md`. No one-off colours or fonts — use the CSS tokens.
7. **Design skill:** use the Taste Skill (`design-taste-frontend`, page kind `software`). The hard rules above override it whenever they conflict.

## Design system

**Status: approved 2026-11-17.** Full spec in `docs/design-system.md`; live tokens in `client/src/index.css`. Summary:

- **Palette:** warm neutrals (ink `#1C1A17`, background `#FAF8F4`, alt `#F2EFE8`, cards `#FFFFFF`, hairline ink at 14%), one accent evergreen `#1F6F54`. Status badges: pending amber, accepted green, rejected rust, completed grey. Stars `#B7791F`. No violet, gradients, glass or shadows on buttons.
- **Fonts:** Instrument Serif (h1/h2 only) + Instrument Sans (everything else).
- **Spacing:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`--s-1`…`--s-10`). Wrap 1280px, gutter 80/24px, 12-column grid, 24px gap.
- **Components:** radius 10 (buttons, inputs, chips) / 16 (cards) / 24 (panels). Flat cards with 1px hairline, no shadows. One solid accent primary button per view. Fixed opaque top nav 72px.
- **Motion:** hover/press only, 150ms in / 120ms out; no scroll animations; respects reduced motion.

## Folder structure

```
skillswap/
├── README.md                 (overview for the professor: features, stack, install, demo logins)
├── AGENTS.md
├── CLAUDE.md                 (handoff summary; imports @AGENTS.md)
├── docs/
│   ├── README.md             (component index)
│   ├── backend.md            (server setup + endpoints)
│   ├── design-system.md
│   └── components/           (one .md per component)
└── client/
    ├── public/
    └── src/
        ├── data.js           (seed data for the database)
        ├── api.js            (every API call; used only by App)
        ├── components/       (reusable UI pieces)
        ├── pages/            (Home, Profile, Matches, Request, Requests, Sessions)
        ├── utils/            (pure functions: userUtils, matchUtils, exchangeUtils)
        ├── index.css         (design tokens + all component styles)
        ├── App.jsx           (root state + page switching)
        └── main.jsx
└── server/
    ├── .env                  (MONGODB_URI, PORT, JWT_SECRET, QUICK_LOGIN_USER_ID, QUICK_LOGIN_ADMIN_ID, SEED_PASSWORD — secret, git-ignored)
    └── src/
        ├── index.js          (Express app)
        ├── db.js             (Mongo connection)
        ├── auth.js           (passwords, JWT sessions, requireAuth)
        ├── jwtSecret.js      (JWT_SECRET check)
        ├── upload.js         (Multer + sharp)
        ├── storage.js        (photo files; swap for Cloudinary here)
        ├── models/           (Mongoose schemas)
        ├── routes/           (one file per resource)
        ├── validation.js
        └── seed.js
```

Run (two terminals): `cd server && npm run dev` (API, :4000) and `cd client && npm run dev` (http://localhost:5173, proxies `/api` to :4000). First time: `npm install` in both folders. `npm run seed` wipes the database in `MONGODB_URI`.
Client libraries: react, react-dom, lucide-react (icons), socket.io-client (socket.js only), framer-motion (swipe deck only, components only: no hooks from it); dev: vite, @vitejs/plugin-react. No router, no state library.
Server libraries: express, mongoose, multer, sharp, stripe, socket.io, nodemailer, jsonwebtoken. Resend is called with Node's built-in `fetch` (no package). Env loaded with Node's `--env-file-if-exists` (no dotenv).

## Data shape (MongoDB collections = `client/src/data.js` exports)

All ids are strings (stored as Mongo `_id`, returned as `id`); dates are ISO strings. Endpoints in `docs/backend.md`.

- `currentUserId`: string — the demo account used by Quick access (`"u1"`). The real logged-in user comes from `GET /api/auth/me`.
- `skillCategories`: string[] — Languages, Music, Tech, Creative, Cooking, Fitness, Business.
- `skills`: `{ id, name, category }` — 20 skills. Later: `GET /api/skills`.
- `users`: `{ id, name, email (private, demo login), bio, photo (link or `/uploads/avatars/<userId>-<timestamp>.webp`), skillsToTeach / skillsToLearn: `{ skillId, language, level }[]` (language = the session is held in; level beginner|intermediate|advanced), location, joinedAt, plus optional role / banned / plan / premiumUntil / emailVerified }` — 19 users (u1 = Quick access account with 13 swap matches, a1 = admin, u12 banned, u18 unconfirmed email). In the DB users also have `passwordHash` (seed: `SEED_PASSWORD`); the API never returns `email` or `passwordHash` except your own email from `/api/auth/me`.
- `exchangeRequests`: `{ id, fromUserId, toUserId, type: "swap"|"practice", skillOffered, skillWanted, message, status: "pending"|"accepted"|"rejected", createdAt }` — 10 requests (see CLAUDE.md and the seed for the rest: swipes, chats, notifications, reports). Practice: skillOffered === skillWanted. `skillOffered` is what the sender teaches; `skillWanted` is what the sender wants to learn. Later: `GET/POST/PATCH /api/requests`.
- `sessions`: `{ id, requestId, type (copied from the request), participants: userId[], date "YYYY-MM-DD", time "HH:MM", format: "online"|"in-person", location (in-person) | null, link (online) | null, status: "upcoming"|"completed"|"cancelled", cancelledBy, cancelReason }` — 15 sessions. Later: `/api/sessions`.
- `reviews`: `{ id, sessionId, reviewerId, revieweeId, rating 1–5, comment, createdAt }` — 12 reviews. Later: `/api/reviews`.

Derived values (average rating, match score, user's requests) are **computed** in `utils/`, never stored in `data.js`.

## Progress

**Done**
- Setup: `AGENTS.md`, `CLAUDE.md`, folders, docs index, `data.js`; design system approved; Taste Skill plugin installed; Vite + React scaffold.
- **Feature 1 — User profiles:** view any profile, edit own (name, location, photo link, bio, skills by category), validation, saved confirmation.
- **Feature 2 — Skill matching:** `utils/matchUtils.js`; MatchesPage with MatchCards ranked by score (skills that line up both ways), then rating, then name; category filter; links to profiles; swap card on other users' profiles.
- **Feature 3 — Exchange requests:** RequestPage composer (only matching skills selectable, message), RequestsPage dashboard with status counts and Received / Sent tabs, accept / decline, status shown on match cards and profiles, nav count of pending received requests.
- **Feature 4 — Session scheduling:** "Ready to schedule" list, SessionScheduler (date ≥ today, time, online link / in-person place), Upcoming and Past lists, Mark as done once the date is reached.
- **Feature 5 — Reviews & ratings:** ReviewForm with StarInput on past sessions, one review per person per session, ratings update profiles, match cards and the landing page immediately; nav count of reviews due.
- Landing page (HomePage) and Toast confirmations.
- Request composer: confirm step before sending; sending closes the request page and returns to where the user came from with a toast.
- Verified end-to-end in headless Chrome at 1440 and 390 (match → request → accept → schedule → done → review → rating updates); no console errors, no horizontal scroll on any page.
- **Backend:** Express + MongoDB (Mongoose) in `server/`, seed script, server-side validation for every rule, client loads/saves through `api.js` with loading/error screens and error toasts. Verified against a local test MongoDB: all endpoints + 20 error cases, and the browser flow (request → confirm → reload → still there).

- **Accounts:** AuthPage (log in / create account / Quick access as Nour in development), log out in NavBar, new accounts land on their profile in edit mode with a welcome note. Server: scrypt password hashes, `AuthSession` collection + HttpOnly cookie, `requireAuth` on every data route, failed-login limiter, JSON-only CSRF guard. Verified against a local test MongoDB (21 API checks) and in headless Chrome at 1440 and 390.
- Atlas connected (cluster0, database `skillswap`).

- 2026-12-01: cleaned the project (removed macOS metadata, Chrome screenshot cache, old build), fixed the Atlas connection on Windows, profile/review forms keep their text when saving fails, non-string ids return 400.

- 2026-12-01 **Phase 1 — Photo upload:** PhotoField (sign-up + profile), `POST /api/users/:id/photo`, Multer + sharp, `storage.js`.
- 2026-12-01 **Phase 2 — Structured skills + practice:** skill entries with language and level, migration script, practice partners (`GET /api/practice`), `type` swap/practice on requests and sessions, seed guard, `DB_NAME`.
- 2026-12-01 **Phase 3 — Admin, reports, blocking:** admin role (seed only), bans, reports, blocks, admin dashboard and log, settings page.
- 2026-12-01 **Phase 4 — Swipe deck:** `Swipe` model, deck, mutual likes, match screen, undo (one step), requests with `source: "swipe"`, phone bottom bar.
- 2026-12-01 **Phase 5 — Free / Premium:** plans, daily limits, `requirePremium`, Premium filters, likes, boost, undo and practice locks, pricing page, demo upgrade, Stripe test mode (code ready, no keys set, never run against real Stripe), admin grant/revoke.
- 2026-12-01 **Phase 6 — Chat and notifications:** Socket.io, conversations, read receipts, unread counts, notification bell, reminders, live refresh.
- 2026-12-01 **Phase 7 — Sessions, search, email, badges:** edit / cancel, Jitsi, .ics, skill search, email confirmation, password reset (Nodemailer), badges.
- 2026-12-06 **Undo, Passed list, Resend:** free users get 1 undo a day (Premium unlimited, `FREE_LIMITS.undos`, `undosLeft` in plan/deck/undo responses), lock + upgrade prompt when used. PassedPage (Premium): `GET /api/swipes/passed`, Like (`/passed/:userId/like`, match screen on a mutual like) and Return to deck (`/passed/:userId/return`); nav link (desktop) + link under the deck. Pricing rows. Seed passes (sw7–sw11). Email: Resend provider next to SMTP, startup provider line and warnings, link check against `CLIENT_URL`, preview text, `test-email` for both providers. Root README.md for the professor; docs/README.md has the Resend domain steps. Verified: 58 API checks, 31 email checks (stubbed Resend, fake SMTP), 22 headless-Chrome checks at 1440 and 390, 0 audit issues.

- 2026-12-17 **JWT login:** `jsonwebtoken`; login/signup/quick sign `{ userId, role, sid }` (HS256, 30 days) into the existing HttpOnly SameSite=Lax cookie; `requireAuth` and the Socket.io login verify it, then require the `AuthSession` row and an unbanned user; clear 401 messages (missing / expired / invalid / ended); `JWT_SECRET` checked at startup (production exits, development warns and uses a temporary secret). Verified: 67 API + socket checks (forged, alg none, HS512, expired, wrong secret, unknown sid, logout, ban, reset, admin, Premium, requireVerified, CSRF, production Secure cookie and startup refusal), 14 headless-Chrome checks through Vite (HttpOnly, no localStorage, live chat, logout), build, 0 audit issues.

**In progress**
- All 7 feature phases are built.
- Development uses `skillswap_dev` (`DB_NAME` in server/.env). The original `skillswap` isn't migrated and its 11 demo users have no email/password. NEVER seed that database: it holds real accounts. Ask before changing `skillswap` in any way.

**Next (ideas, not started)**
- Account settings: change email or password, delete account.
- Migrate the original database (`npm run migrate:skills`) when the user asks.
- Deploy: persistent disk or Cloudinary for photos, CLIENT_URL, SMTP, security headers (CSP), code splitting (bundle over 500 kB).

## Decisions

- 2026-11-17 — Project lives in `~/skillswap`, React app in `client/` (Vite).
- 2026-11-17 — Ids are strings (`u1`, `s1`, `r1`, `se1`, `rv1`) so they can be swapped for MongoDB ObjectIds or SQL ids later.
- 2026-11-17 — Sessions have separate `location` and `link` fields (one is null depending on `format`) instead of one overloaded field.
- 2026-11-17 — Ratings and match scores are derived in `utils/`, not stored, to avoid stale data.
- 2026-11-17 — The Taste Skill was not installed; the design direction was drafted by hand from its published rules. Re-check with the skill once installed.
- 2026-11-17 — Mock photos use `i.pravatar.cc` URLs; avatars fall back to initials if an image fails to load.
- 2026-11-17 — Taste Skill plugin installed (`taste-skill@taste-skill`, user scope). Its scripts target single-page marketing sites; for this app we follow its rules and use `shoot.mjs` for screenshots, but not its deal/gate pipeline.
- 2026-11-17 — Profile edits stay in memory (App state), not localStorage: `data.js` stays the single source of truth until the backend exists. Edits reset on reload.
- 2026-11-17 — No React Router: page switching is `activePage` state in App, because the router's API is hooks (`useNavigate`, `useParams`), which the hooks rule forbids.
- 2026-11-17 — Only `App` imports `data.js`; everything else receives data via props, so swapping mock data for API calls touches one file.
- 2026-11-17 — A skill can't be in both teach and learn lists (picker disables it in the other list).
- 2026-11-17 — Received reviews are shown read-only on profiles now (needed for ratings on profiles); writing reviews is Feature 5.
- 2026-11-17 — Plain global CSS in `index.css` with BEM-style class names, no CSS framework.
- 2026-11-17 — `data.js` fixed so every request's skills match what both users teach/learn; added u11 (Inès) and today's session se7 so every flow can be demoed.
- 2026-11-17 — A match must work both ways; score = skills they teach me + skills I teach them. Ties broken by rating, then name.
- 2026-11-17 — A new request is allowed only when there's no request between the pair or the last one was declined.
- 2026-11-17 — Request composer is a page, not a modal (Taste Skill: never a modal for forms).
- 2026-11-17 — "Mark as done" only when the session date is today or earlier; "today" is the real current date.
- 2026-11-17 — All data arrays (users, requests, sessions, reviews) live in App state; pages derive everything else with `utils/`.
- 2026-11-17 — Added a landing page (HomePage) as the start screen; brand logo returns to it.
- 2026-11-17 — Toast's effect depends only on `notice` (no useCallback allowed, and `onDismiss` changes every render).
- 2026-11-26 — Sending a request goes through an inline confirm step (Edit / Confirm and send), then closes the request page back to the previous page (not the Requests dashboard) with a toast pointing to Requests → Sent.
- 2026-11-26 — Backend: Express 5 + Mongoose on MongoDB Atlas. Our string ids are stored as `_id` and returned as `id`, so API responses match the old mock shape and no component changed.
- 2026-11-26 — (superseded the same day) Login was simulated with `CURRENT_USER_ID`; replaced by real accounts.
- 2026-11-26 — GET /api/requests and /api/sessions return only the current user's; users and reviews are public.
- 2026-11-26 — App updates state only after the server confirms, using the returned record; errors show as an error-tone Toast.
- 2026-11-26 — Vite proxies `/api` to :4000 in dev (not 5000: macOS AirPlay uses it); in production Express serves `client/dist`.
- 2026-11-26 — Validators are duplicated in `server/src/validation.js` rather than imported from the client, so the server can deploy alone.
- 2026-11-26 — Auth: server-side sessions in MongoDB (`AuthSession`, token hash as `_id`, TTL expiry) with an HttpOnly SameSite=Lax cookie, not JWT in localStorage: JavaScript can't read the cookie, and logout really ends the session.
- 2026-11-26 — Passwords hashed with Node's built-in `crypto.scrypt`; no bcrypt/passport/cookie-parser dependencies.
- 2026-11-26 — "Quick access" (log in as u1 without a password) exists only when `QUICK_LOGIN_USER_ID` is set and `NODE_ENV` isn't production. It's a dev shortcut, never a feature of the live site.
- 2026-11-26 — Demo users' emails are `firstname@skillswap.test` in `data.js`; all share `SEED_PASSWORD` (default `skillswap123`).
- 2026-11-26 — Guests see AuthPage (pitch + form) instead of the landing page, because every data route needs a login.
- 2026-12-01 — `db.js` retries with public DNS (1.1.1.1, 8.8.8.8) only when Node's SRV/TXT lookup is refused: on some Windows PCs Node sees only 127.0.0.1 as its DNS server.
- 2026-12-01 — `onSaveProfile` and `onSubmitReview` resolve to true/false; forms close only on true.
- 2026-12-01 — Photos: held in memory, rebuilt by sharp, only then written to disk. Clients can't set an `/uploads` path themselves; files are deleted only when the name starts with the owner's id.
- 2026-12-01 — The JSON-only CSRF guard has one exception: the photo route, which needs `X-Requested-With: SkillSwap`.
- 2026-12-01 — Git repo in `skillswap/`, one commit per phase.
- 2026-12-01 — Skill level and language belong to the user's entry, not the catalogue. Swap: language and level only affect ranking (`fit`). Practice: same language required, level same or adjacent, computed on the server.
- 2026-12-01 — One open request per pair per type. The session type is copied from its request, never sent by the client.
- 2026-12-01 — `npm run seed` refuses databases not ending in _dev/_test; the server refuses unmigrated data.
- 2026-12-01 — Passwords: scrypt N=32768 r=8 p=3, cost stored in the hash, old hashes upgraded at next login. Every token given to a user (cookie, later reset / verification links) comes from `createToken()` and only `hashToken()` is stored.
- 2026-12-01 — Never print or return passwords, hashes or tokens (logs, seed output, API, admin routes). One exception: without SMTP, development prints email links in the terminal (never in production).
- 2026-12-01 — Every route that shows or contacts users goes through `visibility.js`. Blocks hide, never delete. A block is never revealed (404, same as unknown).
- 2026-12-01 — Ids from request bodies must pass `requireId` (text only): `findById({ $ne: 1 })` runs as an operator.
- 2026-12-01 — Admin quick access works only from this computer; Vite sends `X-Forwarded-For` (xfwd) so LAN visitors don't look local.
- 2026-12-01 — AdminPage keeps its own paged lists and gets API functions from App (exception to "data in App state").
- 2026-12-01 — Admins are created by the seed (development) or `npm run make-admin -- email` (any database; asks first, logs as "cli", uses raw collections so it never creates indexes).
- 2026-12-01 — Swipe deck is built on the server (`getSwapMatch` in matching.js mirrors calculateMatchScore: keep in sync). Nothing reveals who liked you until it's mutual. `isMutualLike` in swiping.js is shared.
- 2026-12-01 — Undo keeps one `undoableSwipeId` on the user: one step back only, refused once matched, safe against simultaneous likes.
- 2026-12-01 — The Matches page still allows requests without a mutual like; only the swipe flow requires it.
- 2026-12-01 — Every Premium lock is on the server (`requirePremium`, `consume`); the client only shows locks. `User.toJSON` lists public fields (PUBLIC_FIELDS): new private fields stay private by default.
- 2026-12-01 — Swap matches are computed on the server (GET /api/matches, cards.js); the client keeps `calculateMatchScore` for profiles and the composer.
- 2026-12-01 — Practice: Premium to see partners and send; anyone can accept, schedule and review. Days for limits are UTC.
- 2026-12-01 — Socket.io only pushes; every change goes through the API (same login, CSRF and validation). Socket login: cookie + Origin check.
- 2026-12-01 — client/package.json overrides `ws` (advisory GHSA-37g9-w4hg-h9qr); remove it once engine.io-client updates. Don't run `npm audit fix --force`: it downgrades Socket.io.
- 2026-12-01 — Phone bar: Swipe, Matches, Chat, Requests, Sessions. Profile is the avatar, notifications the bell.
- 2026-12-01 — Email link tokens come after `#` so they never reach servers or other sites; the client removes them from the address bar at once.
- 2026-12-01 — Express 5 calls the listen callback on failure too: index.js exits when the port is taken.
- 2026-12-06 — CLAUDE.md became the session handoff (it still imports AGENTS.md). Start new sessions in the `skillswap/` folder so it loads.
- 2026-12-06 — Undo is no longer Premium-only: free users get 1 a day (supersedes the Phase 5 lock), reset at midnight **UTC** like the other limits. It's counted only after the checks pass and given back if the undo then fails. Undoing doesn't give the swipe back.
- 2026-12-06 — Passed list: no new model; passes are `Swipe { liked: false }`. Listed only while the person could be in your deck (visibility, no open swap, skills line up); other passes are kept, not shown. Like is one conditional update (`liked: false` → `true`, time set to now); Return deletes the pass. Acting from the list clears `undoableSwipeId` if it pointed there, and undo deletes only if `liked` is unchanged, so a Passed-list like is never undone from the deck.
- 2026-12-06 — Demo passes are on Nour (free: shows the lock, then the demo upgrade) and Tomás (Premium), not Mateo: Mateo's skills line up only with Nour, with whom he has an open request.
- 2026-12-06 — The match screen lives in `matchedCard` for both Swipe and Passed; `goTo` clears it when the page changes. MatchScreen got a `keepLabel` prop.
- 2026-12-06 — Email provider order: `RESEND_API_KEY` → Resend; complete SMTP → SMTP; else terminal (development only). One shared `MAIL_FROM`. Resend through `fetch`, not the `resend` package (no new dependency; npm only installs on the hotspot). `sendMail` throws on any link not starting with `CLIENT_URL`.
- 2026-12-17 — Login is a JWT (course requirement) but stays revocable: `jwt.sign({ userId, role, sid })` with `sid` = `AuthSession._id`. `jwt.verify` alone is never enough: the row must exist and the user must not be banned, so logout, ban and reset still end logins at once (supersedes the "not JWT" part of 2026-11-26; the cookie and CSRF rules are unchanged). The token stays in the HttpOnly cookie, never localStorage (XSS can't steal it).
- 2026-12-17 — Only HS256 is accepted (`algorithms: ["HS256"]`), so a token can't pick `none` or another algorithm. `role` in the token is informational: permissions are read from the database on every request.
- 2026-12-17 — `sid` is stored as is (not hashed like link tokens): a leaked database alone still gives no working login, because a token also needs `JWT_SECRET`.
- 2026-12-17 — `JWT_SECRET` ≥ 32 characters. Production exits without it; development warns and uses a random per-run secret. Scripts (seed, make-admin) don't need it. Old random-token cookies fail `jwt.verify`: everyone was logged out once.
