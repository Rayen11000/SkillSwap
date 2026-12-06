# SkillSwap docs

Technical details for developers. For an overview of the project, how to install it and the demo logins, see the [main README](../README.md).

- [design-system.md](design-system.md) — colours, fonts, spacing, components, motion. Every component follows it.
- [backend.md](backend.md) — Express + MongoDB server: setup, settings, endpoints and rules.
- `client/src/api.js` — every call to the API (plain async functions, used only by App).
- `client/src/socket.js` — the live connection (receives only).
- [components/](components/) — one file per component.
- Helpers live in `client/src/utils/` (pure functions, documented inline):
  - `userUtils.js` — users, skills, ratings, dates, profile / login / sign-up validation
  - `matchUtils.js` — `calculateMatchScore`, `getMatchesForUser`, `filterMatchesByCategory`
  - `chatUtils.js` — merging messages, times, message validation
  - `calendarUtils.js` — .ics calendar files
  - `exchangeUtils.js` — requests, sessions, reviews, today's date, request/session/review validation

## Making someone an admin

Signing up never creates an admin. To promote an existing user, on any database (production included):

```bash
cd server
npm run make-admin -- someone@email.com
```

- It uses the database in `server/.env` (`DB_NAME`, or the name in `MONGODB_URI`) and shows its name, the user and what changes.
- Nothing happens until you type `yes`. It refuses unknown, banned or already-admin accounts.
- The change is saved in the admin log (Admin page, Log tab) as "Command line".
- Admins don't take part in swaps: they disappear from matches, and their requests and sessions are hidden from partners. Use a separate account for admin work.

## Email

Used for email confirmation and password reset. The server picks one way to send, at startup, and prints which one:

1. **Resend** when `RESEND_API_KEY` is set (even if the SMTP settings are filled in too).
2. **SMTP** (Gmail) when `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` and `SMTP_PASS` are set.
3. **Neither:** the links are printed in the server terminal (development only). In production, confirmation is then off and password reset isn't available.

`MAIL_FROM` is the sender for both. Restart the server after changing `server/.env`, then check with:

```bash
cd server
npm run test-email -- me@email.com
```

It says which provider it used and, if sending fails, why (for example a wrong key or an unverified domain). It never prints keys or passwords.

- **Gmail:** needs an app password (2-step verification on, then https://myaccount.google.com/apppasswords). `MAIL_FROM` must be your Gmail address.
- **Resend:** `MAIL_FROM` must be an address on a domain you verified (steps below). For a first test before that, `SkillSwap <onboarding@resend.dev>` works, but only to the email address of your own Resend account.
- Addresses ending in `.test` (demo users) are never mailed.
- Links are built from `CLIENT_URL` (default `http://localhost:5173`), and the server refuses to send any other link. Set `CLIENT_URL` to the address people really open (the LAN address when testing on a phone, the public `https://` address when deployed).

### What the emails do for deliverability

- Every email has a plain-text part as well as HTML, with the full link written out (not only behind a button).
- Clear subjects that say what the email is: "Confirm your email for SkillSwap", "Reset your SkillSwap password".
- Links only to our own site (`CLIENT_URL`): no URL shorteners or other domains.
- A short preview line, a footer saying why the person got the email, no images or attachments.
- Never sent to demo addresses, which would only bounce.

### Using Resend with your own domain

You need a domain you own (for example `skillswap-yourname.com`, around €10 a year). Resend recommends sending from a subdomain such as `mail.yourdomain.com`, so your main domain's reputation stays separate.

1. **Create an account** at https://resend.com and confirm your email.
2. **Add the domain:** Resend → **Domains** → **Add Domain**. Type the domain or subdomain (e.g. `mail.yourdomain.com`) and pick a region (EU is fine for Europe). Resend now shows 3–4 DNS records. Leave that page open.
3. **Open your domain's DNS settings** at the company where you bought it (OVH, Gandi, Namecheap, Cloudflare, …): "DNS zone" or "DNS records".
4. **Add each record exactly as Resend shows it** (copy and paste; don't type them out):
   - **DKIM** (proves the email really comes from you): a **TXT** record named `resend._domainkey` (for a subdomain, `resend._domainkey.mail`), with a long value starting `p=`.
   - **SPF** (says Resend may send for you): on the `send` subdomain, a **TXT** record with `v=spf1 include:amazonses.com ~all` and an **MX** record pointing at `feedback-smtp.<region>.amazonses.com` with priority 10. The MX record also brings back bounces and spam complaints. Domains added recently may show **CNAME** records here instead: add whatever Resend lists.
   - These go on `send` and `resend._domainkey`, **not** on the root domain, so they don't clash with an SPF record you may already have.
   - Many DNS panels add the domain to the name for you: type `resend._domainkey`, not `resend._domainkey.yourdomain.com`. If an MX value gets your domain added to the end, add a trailing dot (`feedback-smtp….amazonses.com.`).
   - On Cloudflare, set any CNAME record to **DNS only** (grey cloud), not proxied.
5. **Verify:** back in Resend, click **Verify DNS Records**. It usually turns green within 15 minutes; DNS can take up to 72 hours. If it's still pending after that, use **Restart verification**. To check a record yourself: `nslookup -type=TXT resend._domainkey.yourdomain.com`.
6. **Add DMARC** (once verified; it tells inboxes what to do with fakes and builds trust): a **TXT** record named `_dmarc` (on the root domain) with
   `v=DMARC1; p=none; rua=mailto:you@yourdomain.com`
   `p=none` only monitors and sends you reports. After a few weeks of clean reports you can switch to `p=quarantine`. Only one `_dmarc` record per domain: if one exists, edit it instead.
7. **Turn off click and open tracking** for the domain (Resend → Domains → your domain → Configuration). Click tracking rewrites every link through a tracking address, which looks like a URL shortener to spam filters and changes the links our server checks.
8. **Create an API key:** Resend → **API Keys** → **Create API Key**, permission **Sending access**, limited to your domain. Copy it once (it's shown only once).
9. **Fill in `server/.env` yourself** (never paste the key in a chat, an issue or a commit):
   ```
   RESEND_API_KEY=<the key>
   MAIL_FROM=SkillSwap <hello@mail.yourdomain.com>
   CLIENT_URL=<the address people open>
   ```
   Restart the server: it prints `Email: Resend, from hello@mail.yourdomain.com`. Then run `npm run test-email -- your@address.com` and check the inbox (and spam folder). In Gmail, "Show original" should say **PASS** for SPF, DKIM and DMARC.

To go back to Gmail, empty `RESEND_API_KEY` and set `MAIL_FROM` to your Gmail address again.

## Turning on Stripe (test mode)

Without keys the pricing page shows "Demo upgrade (no payment)". To use Stripe's test mode instead:

1. Create a free Stripe account and copy the test secret key (`sk_test_...`) into `server/.env` as `STRIPE_SECRET_KEY`.
2. Install the Stripe CLI, run `stripe listen --forward-to localhost:4000/api/stripe/webhook` and copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET`.
3. Restart the server. Pay with the test card 4242 4242 4242 4242.

Both values are needed. Live keys are refused.

## Component index

| Component | File | Description |
|---|---|---|
| App | [App.md](components/App.md) | Root: login check (AuthPage when logged out), loads all data from the API, owns data state and page switching, holds every data-changing action |
| AuthPage | [AuthPage.md](components/AuthPage.md) | Page: log in, create an account, or quick access to the demo account |
| NavBar | [NavBar.md](components/NavBar.md) | Fixed top bar with brand, page links (with counts), the logged-in user and log out |
| Toast | [Toast.md](components/Toast.md) | Bottom confirmation or error message that hides after 4 seconds |
| HomePage | [HomePage.md](components/HomePage.md) | Page: landing — pitch, live top matches, how a swap works, a real review |
| ProfilePage | [ProfilePage.md](components/ProfilePage.md) | Page: any user's profile; edit mode on your own, swap card + request on others |
| ProfileHeader | [ProfileHeader.md](components/ProfileHeader.md) | Profile summary card: photo, name, rating, location, counts, action slot |
| ProfileEditForm | [ProfileEditForm.md](components/ProfileEditForm.md) | Draft-based form to edit profile details and skills |
| PhotoField | [PhotoField.md](components/PhotoField.md) | Choose, preview, change or remove a profile photo (upload or link) |
| SkillPicker | [SkillPicker.md](components/SkillPicker.md) | Toggle skills grouped by category, blocking ones in the other list |
| SkillDetails | [SkillDetails.md](components/SkillDetails.md) | Language and level of each chosen skill |
| SkillList | [SkillList.md](components/SkillList.md) | Read-only titled list of skill chips |
| SkillChip | [SkillChip.md](components/SkillChip.md) | One skill tag (teach = solid, learn = dashed), optionally a toggle |
| ReviewList | [ReviewList.md](components/ReviewList.md) | Reviews a user received, with links to reviewers' profiles |
| RatingStars | [RatingStars.md](components/RatingStars.md) | Five stars + numeric rating + review count |
| Avatar | [Avatar.md](components/Avatar.md) | Round photo with initials fallback |
| MatchesPage | [MatchesPage.md](components/MatchesPage.md) | Page (Feature 2): mutual matches ranked by score, with category filter |
| MatchCard | [MatchCard.md](components/MatchCard.md) | One suggested partner: score, rating, skills both ways, request status, actions |
| PracticeCard | [PracticeCard.md](components/PracticeCard.md) | One practice partner: shared skills, levels, request status, actions |
| PracticeSkills | [PracticeSkills.md](components/PracticeSkills.md) | Skills two people are both learning |
| SwapSkills | [SwapSkills.md](components/SwapSkills.md) | The two sides of a swap: they teach you / you teach them |
| RequestPage | [RequestPage.md](components/RequestPage.md) | Page (Feature 3): compose a request — pick skills, write a message, confirm and send |
| RequestsPage | [RequestsPage.md](components/RequestsPage.md) | Page (Feature 3): request dashboard with status counts and Received / Sent tabs |
| RequestRow | [RequestRow.md](components/RequestRow.md) | One request with Accept / Decline / Schedule actions |
| SessionsPage | [SessionsPage.md](components/SessionsPage.md) | Page (Features 4–5): ready to schedule, upcoming and past sessions, reviews |
| SessionScheduler | [SessionScheduler.md](components/SessionScheduler.md) | Form to pick date, time, format and place/link for a session |
| SessionCard | [SessionCard.md](components/SessionCard.md) | One session: date block, partner, details, next action |
| ReviewForm | [ReviewForm.md](components/ReviewForm.md) | Rate a partner 1–5 stars and write a short review |
| StarInput | [StarInput.md](components/StarInput.md) | 1–5 star picker built on radio inputs |
| PageHeader | [PageHeader.md](components/PageHeader.md) | Title row for app pages with description and actions |
| StatusBadge | [StatusBadge.md](components/StatusBadge.md) | Status pill for requests and sessions |
| Tabs | [Tabs.md](components/Tabs.md) | Click-only tab bar with counts |
| ChoiceChips | [ChoiceChips.md](components/ChoiceChips.md) | Single-choice chip group built on radio inputs |
| AdminPage | [AdminPage.md](components/AdminPage.md) | Page: admin dashboard |
| AdminUsers | [AdminUsers.md](components/AdminUsers.md) | Admin: search, ban, remove photos |
| AdminReports | [AdminReports.md](components/AdminReports.md) | Admin: report queue |
| AdminReviews | [AdminReviews.md](components/AdminReviews.md) | Admin: delete reviews |
| AdminLogList | [AdminLogList.md](components/AdminLogList.md) | Admin: action log |
| PagedList | [PagedList.md](components/PagedList.md) | Server list with pages and loading / error / empty states |
| ConfirmButton | [ConfirmButton.md](components/ConfirmButton.md) | Button that asks first |
| ReportPage | [ReportPage.md](components/ReportPage.md) | Page: report a user |
| SettingsPage | [SettingsPage.md](components/SettingsPage.md) | Page: settings, block list |
| SwipePage | [SwipePage.md](components/SwipePage.md) | Page: swipe deck (1 free undo a day), mutual likes, likes |
| PassedPage | [PassedPage.md](components/PassedPage.md) | Page (Premium): people you passed on, with Like and Return to deck |
| SwipeCard | [SwipeCard.md](components/SwipeCard.md) | One draggable card |
| MatchScreen | [MatchScreen.md](components/MatchScreen.md) | It's a match! screen |
| PricingPage | [PricingPage.md](components/PricingPage.md) | Page: Free or Premium |
| PlanCard | [PlanCard.md](components/PlanCard.md) | Your plan, in Settings |
| UpgradePrompt | [UpgradePrompt.md](components/UpgradePrompt.md) | Explains a Premium lock |
| LikesList | [LikesList.md](components/LikesList.md) | People who liked you (Premium) |
| MatchFilters | [MatchFilters.md](components/MatchFilters.md) | Premium filters on Matches |
| ChatPage | [ChatPage.md](components/ChatPage.md) | Page: conversations |
| ConversationList | [ConversationList.md](components/ConversationList.md) | List of conversations |
| MessageThread | [MessageThread.md](components/MessageThread.md) | One open conversation |
| NotificationBell | [NotificationBell.md](components/NotificationBell.md) | Bell with notifications |
| BadgeList | [BadgeList.md](components/BadgeList.md) | Earned badges |
| VerifyBanner | [VerifyBanner.md](components/VerifyBanner.md) | Asks to confirm the email address |
| ForgotPasswordForm | [ForgotPasswordForm.md](components/ForgotPasswordForm.md) | Asks for a reset link |
| ResetPasswordPage | [ResetPasswordPage.md](components/ResetPasswordPage.md) | Page: choose a new password |
| SearchBox | [SearchBox.md](components/SearchBox.md) | Search by skill |
| SearchResults | [SearchResults.md](components/SearchResults.md) | People found by skill |
| SessionActions | [SessionActions.md](components/SessionActions.md) | Calendar, edit, cancel for a session |
