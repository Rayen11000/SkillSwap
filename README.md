# SkillSwap

**Trade skills, not money.** SkillSwap is a web app where people teach each other instead of paying for lessons. You list what you can teach and what you want to learn; SkillSwap finds people where the swap works **both ways**, so both of you teach and both of you learn.

Example: Nour teaches Arabic and wants to learn guitar; Mateo teaches guitar and wants to learn Arabic. They match, agree on a session, meet (online or in person) and review each other afterwards.

## Main features

- **Profiles:** photo, bio, location, and skills to teach / learn, each with a language and a level.
- **Two-way matching:** partners ranked by how many skills line up in both directions, then by fit and rating. Also practice partners (two people learning the same thing, Premium).
- **Swipe deck:** like or pass on people one at a time; a mutual like opens a match screen and a chat.
- **Requests and sessions:** send a swap request, accept or decline, schedule a date, time and place (or an automatic video link), add it to your calendar, edit or cancel.
- **Reviews and badges:** 1–5 stars after each session; badges such as Top Rated or 5 Sessions.
- **Chat and notifications:** live messages with read receipts, a notification bell, session reminders.
- **Free and Premium plans:** free members get daily limits (20 swipes, 3 swap requests, 1 undo). Premium removes them and adds practice partners, filters, "who liked you", the list of people you passed on, and a weekly boost. Payments run in Stripe test mode, or as a clearly labelled demo upgrade.
- **Safety:** email confirmation, password reset, reporting, blocking, and an admin dashboard (bans, reports, review moderation, an action log).

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19 + Vite, plain CSS with design tokens, framer-motion (swipe cards), lucide-react (icons) |
| Backend | Node.js 24, Express 5, Mongoose |
| Database | MongoDB (Atlas in development, or a local server) |
| Live updates | Socket.io |
| Email | Resend or Gmail SMTP (Nodemailer); links printed in the terminal when neither is set up |
| Payments | Stripe (test mode only) |
| Security | scrypt password hashes, JWT login token (jsonwebtoken) in an HttpOnly cookie, checked against a session row so logout, bans and password resets end it at once; server-side validation and permission checks on every route |

The frontend deliberately uses only React's `useState` and `useEffect`, with no router or state library. Every rule (limits, Premium features, who can see whom) is checked on the server.

## Install and run

You need **Node.js 24** and a **MongoDB** database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB installed locally.

```bash
# 1. Install the packages
cd server && npm install
cd ../client && npm install

# 2. Settings: copy the example and fill in MONGODB_URI
cd ../server
cp .env.example .env
#    MONGODB_URI=mongodb://127.0.0.1:27017/skillswap   (local MongoDB) or your Atlas connection string
#    DB_NAME=skillswap_dev                              (the seed only runs on names ending in _dev or _test)
#    JWT_SECRET=<generate one: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))">
#                                                       (required in production; without it development warns and logs everyone out on restart)

# 3. Fill the database with demo data (wipes that database first)
npm run seed
```

Then start two terminals:

```bash
cd server && npm run dev     # API on http://localhost:4000
cd client && npm run dev     # website on http://localhost:5173
```

Open **http://localhost:5173**. Email, Stripe and the other optional settings are explained in `server/.env.example`; without them the app still works fully (email links appear in the server terminal, and Premium uses the demo upgrade).

## Demo logins

After `npm run seed`, every demo account uses the password **`skillswap123`**. The **Quick access** button on the login page logs in as Nour without a password (development only).

| Account | Email | What to try |
|---|---|---|
| Nour Haddad | `nour@skillswap.test` | Free plan; most demo data (matches, requests, sessions, chats) is around her. Try the swipe deck, then the demo upgrade |
| Mateo Ruiz | `mateo@skillswap.test` | Premium |
| Lena Fischer | `lena@skillswap.test` | Premium |
| Tomás Silva | `tomas@skillswap.test` | Premium, cancelled (keeps it until June 2027); has a pass in his Passed list |
| Hannah Weiss | `hannah@skillswap.test` | Badges: Top Rated, 5 Sessions |
| Nadia Costa | `nadia@skillswap.test` | Email not confirmed yet (can browse, can't swipe or message) |
| Site Admin | `admin@skillswap.test` | Admin dashboard |
| Max Promo | `max@skillswap.test` | Banned: login is refused |

Demo addresses end in `.test`, so no real email is ever sent to them.

## Documentation

- [docs/README.md](docs/README.md): developer details (components, email and Resend setup, Stripe, making an admin)
- [docs/backend.md](docs/backend.md): server settings, every API endpoint and its rules
- [docs/design-system.md](docs/design-system.md): colours, fonts, spacing and components
- [docs/components/](docs/components/): one page per React component
