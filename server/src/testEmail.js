// Checks the email settings in server/.env by sending one message through the provider the server would use
// (Resend when RESEND_API_KEY is set, otherwise SMTP):
//   npm run test-email -- me@email.com
// Keys and passwords are never printed.
import { MAIL_PROVIDER, checkConnection, describeMail, getClientUrl, getMailWarnings, getMissingSettings, isMailConfigured, sendMail } from "./mail.js";

function stop(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

const to = (process.argv[2] || "").trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) stop("Give an address: npm run test-email -- me@email.com");
if (!MAIL_PROVIDER) stop("Email isn't set up. Fill in RESEND_API_KEY and MAIL_FROM (or the SMTP_ settings and MAIL_FROM) in server/.env.");
if (!isMailConfigured()) stop(`Email isn't set up. Missing in server/.env: ${getMissingSettings().join(", ")}`);

console.log(`  ${describeMail()}`);
console.log(`  Links:  ${getClientUrl()}`);
for (const warning of getMailWarnings()) console.warn(`  ⚠ ${warning}`);

if (MAIL_PROVIDER === "smtp") {
  console.log(`  Server: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT} (secure: ${process.env.SMTP_SECURE === "true"})`);
  try {
    await checkConnection();
    console.log("✔ Connected and logged in");
  } catch (error) {
    const hint = error.code === "EAUTH" ? " Check SMTP_USER and SMTP_PASS (Gmail needs an app password)." : " Check SMTP_HOST, SMTP_PORT, SMTP_SECURE and your network.";
    stop(`Could not connect: ${error.code || error.message}.${hint}`);
  }
}

const HINTS = {
  RESEND_401: " The API key is wrong or was deleted: create a new one in Resend → API Keys.",
  RESEND_403: " Usually the MAIL_FROM domain isn't verified yet (Resend → Domains), or onboarding@resend.dev can only send to your own Resend email.",
  RESEND_422: " Check that MAIL_FROM looks like: SkillSwap <hello@yourdomain.com>.",
  RESEND_429: " Too many emails at once, or the daily limit of the free plan.",
};
try {
  await sendMail({
    to,
    subject: "SkillSwap test email",
    preview: "Your email settings work.",
    heading: "Your email settings work",
    paragraphs: [`This is a test message from your SkillSwap server, sent with ${MAIL_PROVIDER === "resend" ? "Resend" : "SMTP"}.`],
    button: "Open SkillSwap",
    url: getClientUrl(),
    footer: "Sent with npm run test-email.",
  });
  console.log(`✔ Sent to ${to}. Check the inbox (and the spam folder).`);
} catch (error) {
  stop(`Could not send: ${error.message}${HINTS[error.code] || ""}`);
}
process.exit(0);
