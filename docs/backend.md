# Backend — Express + MongoDB

The API lives in `server/`. It stores everything in MongoDB (Atlas) and the React app talks to it through `client/src/api.js`.

## Run it

```bash
# one time
cd server && npm install
# put your connection string in server/.env (MONGODB_URI), then:
npm run seed      # only on databases ending in _dev or _test: fills the database with the starter data from client/src/data.js (wipes SkillSwap collections first,
                  # including accounts created on the site). Demo users log in with their data.js email + SEED_PASSWORD

# every time (two terminals)
cd server && npm run dev     # API on http://localhost:4000 (restarts on file changes)
cd client && npm run dev     # site on http://localhost:5173, forwards /api to :4000
```

Production-style: `cd client && npm run build`, then `cd server && npm start` serves both the API and the built site on port 4000.

## Settings (`server/.env`, never commit it)

| Name | Meaning |
|---|---|
| `MONGODB_URI` | Atlas connection string, including the database name `/skillswap` |
| `DB_NAME` | Database to use, overriding the name in `MONGODB_URI`. `skillswap_dev` for development |
| `PORT` | API port (default 4000; the Vite proxy points here) |
| `QUICK_LOGIN_USER_ID` | Account the "Quick access" button logs into (`u1`). Remove it to hide the button; it's always off when `NODE_ENV=production` |
| `QUICK_LOGIN_ADMIN_ID` | Admin for the second Quick access button (`a1`). Only from this computer, never in production |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Optional, test mode only |
| `CLIENT_URL` | The site's address: Stripe returns there and every email link is built from it (default `http://localhost:5173`) |
| `ALLOW_DEMO_UPGRADE` | `true` to allow the demo upgrade in production |
| `MAIL_FROM` | Email sender for both providers, e.g. `SkillSwap <hello@yourdomain.com>` |
| `RESEND_API_KEY` | Email through Resend. When set, Resend is used (even if SMTP is filled in). See docs/README.md |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Email through SMTP (Gmail), used when `RESEND_API_KEY` is empty. See docs/README.md |
| `JWT_SECRET` | Signs the login tokens (JWT). At least 32 characters; generate with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`. Production refuses to start without it; development warns and uses a temporary one (logins end on restart). Changing it logs everyone out |
| `SEED_PASSWORD` | Password `npm run seed` gives every demo user (default `skillswap123`) |
| `NODE_ENV` | Set to `production` when deployed: adds `Secure` to the login cookie and disables Quick access |

`server/.env.example` shows the shape without secrets.

## Files

- `src/index.js` — Express app, routes, error handler, serves `client/dist` when built.
- `src/db.js` — connects with Mongoose; prints a clear message if the URL is missing or wrong. Retries with public DNS if the Atlas lookup is refused (Windows).
- `src/auth.js` — password hashing (scrypt), login sessions (JWT + `AuthSession`), the `requireAuth` middleware, failed-login limiter.
- `src/jwtSecret.js` — reads and checks `JWT_SECRET` at startup.
- `src/upload.js` — Multer (memory only) + sharp: checks and rebuilds uploaded photos.
- `src/storage.js` — saves and deletes photo files in `server/uploads/avatars/` (git-ignored). The only file to change for Cloudinary.
- `src/constants.js` — languages, levels, request types. `src/matching.js` — practice rules.
- `src/migrateSkills.js` — moves old data to structured skills. `npm run migrate:skills` is a dry run; add `-- --apply` to change data. The server refuses to start on unmigrated data.
- `src/makeAdmin.js` — `npm run make-admin -- email` promotes a user to admin (see docs/README.md).
- `src/models/` — `Category`, `Skill`, `User`, `ExchangeRequest`, `Session`, `Review`, `AuthSession`. `_id` is our string id (`u1`, `r3`, …); JSON output renames it to `id`, so responses have the same shape as `data.js`.
- `src/routes/` — one file per resource.
- `src/validation.js` — server-side copies of the client validators (the server never trusts the browser).
- `src/seed.js` — loads `client/src/data.js` into the database.

## How login works

- **Sign up** stores the user with a `passwordHash` (scrypt N=32768 r=8 p=3 + random salt, never the password itself; older hashes are upgraded at the next login). Emails are unique and stored lowercase.
- **Log in / sign up / Quick access** check the account and create an `AuthSession` row with a random id (`sid`). The server signs a JWT `jwt.sign({ userId, role, sid }, JWT_SECRET, { expiresIn: "30d" })` (HS256) and sends it in an `HttpOnly; SameSite=Lax` cookie (`skillswap_session`, 30 days, `Secure` in production). It is never in a response body or localStorage. MongoDB deletes expired rows itself (TTL index).
- Every data route goes through `requireAuth`: `jwt.verify` (HS256 only), then the `sid` row must still exist for that `userId`, then the user must exist and not be banned. It sets `req.userId`, `req.userRole`, `req.isPremium`, `req.isVerified` from the **database**, not the token, so role and plan changes apply at once. 401 messages: no cookie "Please log in to continue.", expired "Your login has expired…", bad signature or shape "Your login isn't valid…", row deleted or user banned "Your session has ended…". The site shows the login screen.
- **Log out** deletes the session row (even with an expired token), disconnects its sockets and clears the cookie. A ban and a password reset delete all the user's rows, so their tokens stop working at once although still validly signed.
- Private fields: `email` and `passwordHash` are stripped from every user in API responses; only `/api/auth/me` returns your own email.
- Protection: same error for unknown email / wrong password; 10 failed logins per IP + email per 15 minutes → 429; non-GET API requests must be JSON (with the SameSite cookie this blocks cross-site forged requests). Photo uploads are multipart and need the `X-Requested-With` header instead.
- Uploaded photos are public at `/uploads/avatars/...` to anyone with the link. Many hosts erase local files on redeploy: use a persistent disk or Cloudinary there.

## Endpoints

All errors are `{ "error": "message" }` with a 400 / 401 / 403 / 404 / 409 / 415 / 429 status. Every route except `/api/auth/*` and `/api/health` needs a login.

| Method | Path | Body | Rules |
|---|---|---|---|
| GET | `/api/auth/me` | | `{ user }` (with email) for the logged-in account, or 401 |
| GET | `/api/auth/options` | | `{ quickLogin, quickAdmin }`, each `{ name, photo }` or null |
| POST | `/api/auth/signup` | name, email, password | name 1–60; valid email not already used; password ≥ 8; logs in |
| POST | `/api/auth/login` | email, password | sets the cookie |
| POST | `/api/auth/quick` | as | `"admin"`: `QUICK_LOGIN_ADMIN_ID`, only from this computer; otherwise `QUICK_LOGIN_USER_ID` (404 when disabled) |
| POST | `/api/auth/logout` | `{}` | ends the session |
| GET | `/api/categories` | | category names in display order |
| GET | `/api/skills` | | all skills |
| GET | `/api/skill-options` | | `{ languages, levels }` |
| GET | `/api/practice` | | **Premium.** Practice partners: learning the same skill, in the same session language (required), at the same or adjacent level. `[{ userId, skills: [{ skillId, language, myLevel, theirLevel }] }]` |
| GET | `/api/users` | | all users |
| PUT | `/api/users/:id` | name, bio, photo, location, skillsToTeach, skillsToLearn | own profile only; same rules as `validateProfile`; skills are `{ skillId, language, level }` with a known language and level; each skill listed once; `photo` is empty, an http(s) link, or your unchanged uploaded path |
| POST | `/api/users/:id/photo` | multipart, one file in `photo`, header `X-Requested-With: SkillSwap` | own profile only; jpg/png/webp (type, extension and real content checked); max 5 MB; saved as 400×400 webp; deletes the old upload |
| GET | `/api/requests` | | requests the current user sent or received |
| POST | `/api/requests` | toUserId, type, skillOffered, skillWanted, message, source | `source: "swipe"` needs a mutual like (403). Swaps: 3 a day on the free plan (429). Practice: **Premium** to send, free to accept. `type` swap (default): skills must line up both ways. practice: same skill on both sides, must be in your shared practice skills. message 1–300; no pending/accepted request **of that type** between the pair |
| PATCH | `/api/requests/:id` | status: accepted \| rejected | receiver only; request must be pending |
| GET | `/api/sessions` | | sessions the current user is in |
| POST | `/api/sessions` | requestId, date, time, format, location, link | accepted request you're in; no other upcoming session for it; date ≥ today |
| PATCH | `/api/sessions/:id` | status: completed | participant only; date ≤ today |
| GET | `/api/reviews` | | all reviews (public) |
| POST | `/api/reviews` | sessionId, rating, comment | completed session you're in; one review per person per session; reviewee = other participant |
| POST | `/api/auth/verify` | token | confirms the email address (link, 24 h, once) |
| POST | `/api/auth/resend` | `{}` | login; 5 an hour |
| POST | `/api/auth/forgot` | email | same answer for every address; 3 mails an hour per address; 503 without a way to send |
| POST | `/api/auth/reset` | token, password | link 1 h, once; ends every login |
| GET | `/api/users/badges` | | `{ userId: [badge ids] }` |
| GET | `/api/search?q=&language=&level=&location=` | | people who teach a skill containing q; filters are **Premium** |
| PUT | `/api/sessions/:id` | date, time, format, location, link, reason | either person, upcoming only |
| POST | `/api/sessions/:id/cancel` | reason | either person, upcoming only |
| GET | `/api/chat` | | everyone you can chat with, latest first, with unread counts |
| GET | `/api/chat/:userId/messages?before=` | | 30 messages, oldest first. `{ messages, hasMore, partnerReadSeq, myReadSeq }` |
| POST | `/api/chat/:userId/messages` | text | plain text, 1–2000; 30 a minute (429) |
| POST | `/api/chat/:userId/read` | seq | read up to this message |
| GET | `/api/notifications` | | `{ items, unread }`, latest 30 |
| POST | `/api/notifications/:id/read`, `/read-all` | `{}` | your own only |
| GET | `/api/plan` | | plan, what's left today (`swipesLeft`, `requestsLeft`, `undosLeft`; null = no limit), `limits`, boost, billing mode (`stripe`, `demo`, `none`) |
| POST | `/api/plan/checkout` | `{}` | Stripe mode only. `{ url }` |
| POST | `/api/plan/demo-upgrade` | `{}` | demo mode only: 30 days, nothing charged |
| POST | `/api/plan/cancel`, `/resume` | `{}` | Premium stays until `premiumUntil` |
| POST | `/api/plan/boost` | `{}` | **Premium.** First in decks for 24 h, once a week |
| GET | `/api/matches?language=&level=&location=` | | swap match cards, best first. The filters are **Premium** |
| GET | `/api/swipes/likes` | | **Premium.** People who liked you |
| GET | `/api/swipes/deck` | | `{ cards, hasMore, canUndo, undosLeft }`: two-way matches, best first, without people swiped, hidden, or with a pending/accepted swap. Never says who liked you |
| GET | `/api/swipes/matches` | | mutual likes, newest first |
| POST | `/api/swipes` | userId, liked | must be in your deck; once per person; 20 a day on the free plan (429). `{ matched, canUndo, swipesLeft }` |
| POST | `/api/swipes/undo` | `{}` | Takes back only the most recent swipe, unless it became a match. Free plan: 1 a day (429 `limit_reached`; counted only when the undo succeeds); Premium: no limit. `{ card, undosLeft }` |
| GET | `/api/swipes/passed` | | **Premium.** Your passes, newest first: `[{ user, theyTeachMe, iTeachThem, score, fit, rating, passedAt }]`. Only people you could swipe on now (not hidden, no open swap, skills line up) |
| POST | `/api/swipes/passed/:userId/like` | `{}` | **Premium**, confirmed email. Turns the pass into a like (one conditional update). `{ matched, card }`; on a match the other person gets a notification. 404 if not in your list, 409 if already liked. Not undoable from the deck |
| POST | `/api/swipes/passed/:userId/return` | `{}` | **Premium.** Deletes the pass: they're back in your deck. `{ returned: true }` |
| GET | `/api/report-reasons` | | `[{ value, label }]` |
| POST | `/api/reports` | userId, reason, description | description 10–1000; not yourself or an admin; one open report per pair |
| GET | `/api/blocks` | | people you blocked |
| POST | `/api/blocks` | userId | hides both people from each other |
| DELETE | `/api/blocks/:userId` | `{}` | unblock; everything comes back |

### Admin (`requireAdmin`: 403 for everyone else). Lists answer `{ items, total, page, pages }`

| Method | Path | Body | Rules |
|---|---|---|---|
| GET | `/api/admin/stats` | | numbers for the overview |
| GET | `/api/admin/users?search=&page=` | | name or email contains the text |
| PATCH | `/api/admin/users/:id` | banned, reason | not yourself or another admin; banning deletes their login sessions |
| PATCH | `/api/admin/users/:id/plan` | premium | grant adds 30 days; revoke ends it now and cancels a Stripe subscription |
| DELETE | `/api/admin/users/:id/photo` | `{}` | removes the photo and its file |
| GET | `/api/admin/reports?status=&page=` | | |
| PATCH | `/api/admin/reports/:id` | status: resolved \| dismissed | open reports only |
| GET | `/api/admin/reviews?page=` | | |
| DELETE | `/api/admin/reviews/:id` | `{}` | |
| GET | `/api/admin/log?page=` | | who did what, when |

## Email, badges and sessions

- `src/mail.js`: chooses the provider once at startup: Resend (`RESEND_API_KEY`, HTTPS API through Node's `fetch`, no package), else SMTP (Nodemailer), else links in the terminal (development only). The server prints which one at startup, with warnings (missing settings, a gmail.com sender with Resend, a localhost or http `CLIENT_URL` in production). Every email has a plain-text and an HTML part, and `sendMail` refuses any link that doesn't start with `CLIENT_URL`. Errors carry the status and message, never the key. `src/emailTokens.js`: single-use links, stored as SHA-256 hashes. `src/rateLimit.js`: in-memory limits.
- `requireVerified`: swiping, sending requests and messaging need a confirmed email (403, `email_unverified`). Accounts without the `emailVerified` field count as confirmed.
- `src/badges.js`: computed, never stored. First Swap (a finished swap), 5 / 10 Sessions, Top Rated (4.5 or more from 5 reviews), Polyglot (3 languages: session languages plus language skills taught).
- Online sessions without a link get `https://meet.jit.si/SkillSwap-<random>`.
- A block or ban cancels the upcoming sessions between the two (`src/cancelSessions.js`); the other person gets a message that names nobody.

## Chat, notifications and live updates

- **Who can chat:** accepted request (swap or practice) or mutual like, and neither hidden from the other. Checked on every read and send (`requireChat`); otherwise 404. Admins can't read chats.
- `src/chat.js`: one `Conversation` per pair (`_id` = both ids, sorted); messages are numbered (`seq`), `reads` holds how far each person read. Text is cleaned (control and direction characters) and never treated as HTML.
- `src/realtime.js` (Socket.io, `/socket.io`): logs in with the same cookie (same JWT + session row check), checks the Origin, and only pushes: `chat:message`, `chat:read`, `chat:changed`, `notifications:changed`, `data:changed`. The one event it receives is `chat:open`. Logging out, a ban and expiry disconnect. One server process only (several need the Redis adapter).
- `src/notify.js`: `notify(userId, type, { actorId, key, renew, ... })`. Never throws. With a `key` a user gets it once (reminders, matches, one per conversation). Deleted after 90 days.
- `src/reminders.js`: every 15 minutes while the server runs, "your session is tomorrow" (server date).

## Plans and payments

- `src/plans.js`: limits, price, `isPremium`. Premium counts while `premiumUntil` is ahead, so it ends by itself. Other users only see `premium: true | false`.
- `requirePremium` (auth.js) answers 403 with `code: "premium_required"`. Daily limits (`src/usage.js`, atomic counter, days in UTC) answer 429 with `code: "limit_reached"`.
- `src/billing.js`: Stripe in test mode when both `STRIPE_SECRET_KEY` (`sk_test_`) and `STRIPE_WEBHOOK_SECRET` are set; otherwise the demo upgrade (in production only with `ALLOW_DEMO_UPGRADE=true`).
- `POST /api/stripe/webhook`: called by Stripe, checked by signature instead of the JSON/CSRF rule and login. Handles `customer.subscription.created / updated / deleted`; duplicates and out-of-order events are ignored. Returning from the payment page never grants anything by itself.

## Who sees whom

`src/visibility.js`: people blocked in either direction, banned accounts and admins are left out of users, practice, requests and sessions, and direct actions answer 404. A hidden person's review still counts in ratings, without its text or author. Ids in request bodies go through `requireId` so objects can't run as database operators.

## Next steps

- Deploy: host the server (e.g. Render/Railway) with `MONGODB_URI` set as an environment variable, and allow that host's IP in Atlas → Network Access.
