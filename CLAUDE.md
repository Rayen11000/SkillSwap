# SkillSwap: start here

Handoff for a new session. Read this file, then `AGENTS.md` (loaded at the bottom: hard rules, design system, data shapes, full decisions log). Endpoints are in `docs/backend.md`, components in `docs/README.md`. `README.md` (root) is the short overview for the professor: keep it in sync when features, setup or demo logins change.

## Rules (always)

1. **Database:** develop on `skillswap_dev` only (`DB_NAME=skillswap_dev` in `server/.env`). **Never read from, write to, seed or migrate the original `skillswap` database without asking first.** It holds the user's real accounts and still has the pre-Phase-2 skill format.
2. **Secrets:** never ask for, print, log, copy or commit anything from `server/.env` (Atlas URI, JWT_SECRET, SMTP password, Stripe keys). Check settings by variable *name* only. If the user pastes a secret, don't use or store it; tell them to revoke it.
3. **Plan before coding:** for any feature or larger change, send a short plan (files, models, packages, conflicts with existing rules) and wait for an OK.
4. **Commit after each piece of work**, with a clear message. Run the build and the relevant checks first. Never commit `server/.env` or `server/uploads/avatars/*`.
5. Follow the hard rules in `AGENTS.md`: only `useState`/`useEffect`; API calls only via `client/src/api.js` from `App`; one doc per component in `docs/components/`; server-side validation for every change; design tokens from `docs/design-system.md`.
6. Update `AGENTS.md` (Progress + Decisions) and the affected docs at the end of each task.

## What it is

A web app where people trade skills instead of paying for lessons: each user lists skills to teach and to learn, gets matched with people where the swap works both ways, sends requests, schedules sessions, chats, and reviews each other. School project.

- **Frontend:** React 19 + Vite in `client/`. No router (page switching is `activePage` state in `App.jsx`), no state library, plain CSS (`client/src/index.css`).
- **Backend:** Express 5 + Mongoose in `server/`, MongoDB Atlas. Socket.io for live updates, email through Resend (HTTPS API) or Gmail SMTP (Nodemailer), Stripe (test mode only, code ready, no keys set).
- **Login:** scrypt password hashes; a JWT `{ userId, role, sid }` (jsonwebtoken, HS256, 30 days, `JWT_SECRET`) in an HttpOnly SameSite=Lax cookie. `requireAuth` and the socket verify it, then require the `AuthSession` row `sid` and an unbanned user, so logout, ban and reset still end logins at once.

## The 7 phases and later work (each one commit)

| Phase | Commit | Added |
|---|---|---|
| Base | `d5cfa87` | Profiles, two-way matching, requests, sessions, reviews, accounts (built before the phases) |
| 1 Photos | `85c221c` | Profile photo upload (Multer + sharp, 400×400 webp), link fallback, `storage.js` |
| 2 Skills + practice | `71cd50e` | Skill entries `{ skillId, language, level }`, practice partners, `type` swap/practice on requests and sessions, `DB_NAME`, seed guard, migration script |
| Security audit | `4fa6e8b` | scrypt N=32768 r=8 p=3 with rehash on login, no password in seed output |
| 3 Admin | `42f624c` | Admin role, bans, reports, blocking, admin dashboard + `AdminLog`, settings page; ids must be text (`requireId`) |
| make-admin | `be54789` | `npm run make-admin -- email` |
| 4 Swipe | `3187005` | Swipe deck (framer-motion), mutual likes, match screen, one-step undo, phone bottom bar |
| 5 Premium | `a46df27` | Free/Premium plans, daily limits, `requirePremium`, filters, likes, boost, pricing page, demo upgrade, Stripe test mode, admin grant/revoke |
| 6 Chat | `3420b28` | Socket.io chat (pushes only; changes go through the API), read receipts, notifications bell, session reminders, live page refresh |
| 7 Extras | `97e8ce3` | Edit/cancel sessions, Jitsi links, .ics files, skill search, email confirmation + password reset, badges |
| Undo, Passed, Resend | (2026-12-06) | 1 free undo a day (Premium unlimited), Premium Passed list (Like / Return to deck), Resend email provider, root README |
| JWT login | (2026-12-17) | `jsonwebtoken`, token in the same HttpOnly cookie, still revocable through `AuthSession`, `JWT_SECRET` startup check |

## Conventions

```
skillswap/
├── CLAUDE.md, AGENTS.md
├── docs/            README.md (components, email, Stripe, make-admin), backend.md (endpoints), design-system.md, components/*.md
├── client/src/
│   ├── App.jsx      all state, page switching, every data-changing handler
│   ├── api.js       every API call (only App imports it); socket.js (live connection, receive only)
│   ├── pages/  components/  utils/ (pure helpers: userUtils, matchUtils, exchangeUtils, chatUtils, calendarUtils)
│   ├── data.js      seed data only (loaded by npm run seed)
│   └── index.css    tokens + all styles (BEM-like class names)
└── server/src/
    ├── index.js     Express app: JSON-only CSRF guard (photo upload and Stripe webhook are the exceptions), routes, error handler
    ├── models/      one Mongoose model per file; string ids ("u1", "r3"), `_id` returned as `id` (models/shared.js)
    ├── routes/      one router per resource; handlers throw `HttpError` / `badRequest` (errors.js)
    ├── validation.js  server checks, mirrored by the client validators in utils/
    ├── auth.js      sessions, requireAuth / requireAdmin / requirePremium / requireVerified
    ├── visibility.js  who sees whom (blocks, bans, admins): every route showing users goes through it
    └── matching.js, cards.js, chat.js, notify.js, realtime.js, plans.js, usage.js, billing.js, mail.js, badges.js ...
```

- **Routes:** validate input first (`validation.js`, `requireId` for ids from bodies), check permission and visibility, then use conditional updates (`findOneAndUpdate` with the expected state) so races count once.
- **Models:** private fields never leave the server; `User.toJSON` lists public fields (`PUBLIC_FIELDS`), so new fields are private by default.
- **Errors:** `{ error, code? }` JSON. Codes the client reacts to: `premium_required`, `limit_reached`, `email_unverified`.
- **Every data change:** call `notify()` / `dataChanged()` when another user should see it live.

## Run

Two terminals (Node 24):

```powershell
cd server; npm run dev                # API on :4000 (restarts on file changes)
cd client; npm run dev -- --host      # site on :5173; --host lets other devices on the Wi-Fi connect
```

- **JWT_SECRET:** the user puts it in `server/.env` themselves (`node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`). Without it development prints a warning and logs everyone out on each restart; production won't start.
- **First time / after pulling:** `npm install` in both folders. The user's usual network blocks the npm registry: installs only work on their phone hotspot.
- **Other devices:** open `http://<PC Wi-Fi IPv4>:5173` (find it with `ipconfig`). Set `CLIENT_URL=http://<that IP>:5173` in `server/.env` so email links work there, then restart the backend.
- **"Could not connect to MongoDB" / connection closed:** the current internet address isn't allowed in Atlas → Network Access. The user adds it in the Atlas website.
- **"DNS lookup refused, retrying with public DNS servers…"** is normal on this PC.
- **Port taken:** the server now exits with "Port 4000 is already in use".

## Seed, admin, email

- `cd server; npm run seed` wipes and refills the database in `.env`. It refuses names not ending in `_dev` / `_test`. Check `DB_NAME=skillswap_dev` first.
- `npm run make-admin -- someone@email.com` promotes a user on any database (asks for "yes", logged in the admin log).
- **Email provider:** `RESEND_API_KEY` set → Resend; else complete SMTP settings → Gmail SMTP; else development prints links in the server terminal. `MAIL_FROM` is shared (Resend: an address on the verified domain; Gmail: the Gmail address). The server prints the provider at startup. The user fills in keys themselves: never ask for them. Resend domain steps (SPF, DKIM, DMARC) are in `docs/README.md`.
- `npm run test-email -- me@email.com` sends one test message through the active provider and explains failures.
- `npm run migrate:skills` (dry run) / `-- --apply`: only for the original database, and only when the user asks.

## Test

There's no automated test suite in the repo. During the phases, API and headless-Chrome scripts ran against a throwaway local MongoDB (`C:\Program Files\MongoDB\Server\5.0\bin\mongod.exe` on port 27099), but they lived in a temporary folder and are probably gone. Puppeteer isn't installed and Python isn't on this PC: drive Chrome through its DevTools port with Node's built-in `WebSocket`. To check a change:

1. `cd client; npx vite build --outDir <temp folder>` (don't leave `client/dist`: Express serves it when present).
2. Start a throwaway mongod and a test server with `MONGODB_URI=mongodb://127.0.0.1:27099/x DB_NAME=check_test PORT=4099 SEED_PASSWORD=testpass123 JWT_SECRET=<random, made in the test script>`, seed it, and test the endpoints (and the UI through Vite with a proxy to 4099). Run `node src/seed.js` / `node src/index.js` directly, **not** `npm run …`: the npm scripts load `server/.env`, which would add the real SMTP / Resend / Atlas settings.
3. Never point tests at Atlas. Use a fake SMTP server and a stubbed `fetch` for Resend, never the real settings.
4. `npm audit` in both folders (0 vulnerabilities at the last check; `client/package.json` overrides `ws`, don't run `npm audit fix --force`).

## Demo logins (`skillswap_dev`)

All use the demo password `skillswap123` (the seed's default `SEED_PASSWORD`). Emails are `firstname@skillswap.test` (never mailed).

| Account | Email | Notes |
|---|---|---|
| Nour (Quick access) | nour@skillswap.test | free plan; most demo data is around her; 4 seeded passes (Lena, Omar, Priya, Jonas) for the Passed list: locked until the demo upgrade, and Like on Lena makes a match |
| Site Admin | admin@skillswap.test | Quick access "admin" button only on this PC |
| Mateo, Lena | mateo@, lena@ | Premium (Mateo's skills line up only with Nour, so his deck and Passed list are empty) |
| Daniel | daniel@ | Premium **expired** in the seed: counts as free |
| Tomás | tomas@ | Premium, cancelled (keeps it until June 2027); passed on Nour, so his Passed list shows her |
| Hannah | hannah@ | Top Rated, 5 Sessions badges |
| Nadia | nadia@ | email not confirmed |
| Max | max@ | banned (login refused) |
| Others | aiko@, lucas@, sara@, camille@, youssef@, ines@, omar@, yuki@, priya@, jonas@ | |

## Open items

- **Original database:** not migrated; its 11 demo users have no email/password. Ask before doing anything with it.
- **Security:** the Atlas password is short (user's choice for now); no security headers (CSP); rate limits are in memory and reset on restart; Quick access (Nour) works for anyone on the same network in development.
- **Not tested for real:** Stripe payments (only against a fake server). Real Gmail and real Resend delivery were not tested end to end (Resend only against a stubbed `fetch`; the user adds the key and verifies a domain themselves).
- **Hosting:** photos are on local disk (needs a persistent disk or Cloudinary); live updates need a single server process; set `NODE_ENV=production`, an `https://` `CLIENT_URL`, and Resend or SMTP.
- **Ideas not started:** account settings (change email/password, delete account), code splitting (bundle over 500 kB), a real test suite in the repo.
- **Date limits:** sessions have no time zone (server date for reminders, local time in .ics).

@AGENTS.md
