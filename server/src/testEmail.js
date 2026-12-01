// Checks the email settings in server/.env by sending one message:
//   npm run test-email -- me@email.com
import { MAIL_SETTINGS, checkConnection, getClientUrl, isMailConfigured, sendMail } from "./mail.js";

function stop(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

const to = (process.argv[2] || "").trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) stop("Give an address: npm run test-email -- me@email.com");
if (!isMailConfigured()) {
  const missing = Object.entries(MAIL_SETTINGS).filter(([, value]) => !value).map(([name]) => name);
  stop(`Email isn't set up. Missing in server/.env: ${missing.join(", ")}`);
}

// The password is never printed.
console.log(`  Server: ${MAIL_SETTINGS.SMTP_HOST}:${MAIL_SETTINGS.SMTP_PORT} (secure: ${process.env.SMTP_SECURE === "true"})`);
console.log(`  User:   ${MAIL_SETTINGS.SMTP_USER}`);
try {
  await checkConnection();
  console.log("✔ Connected and logged in");
} catch (error) {
  const hint = error.code === "EAUTH" ? " Check SMTP_USER and SMTP_PASS (Gmail needs an app password)." : " Check SMTP_HOST, SMTP_PORT, SMTP_SECURE and your network.";
  stop(`Could not connect: ${error.code || error.message}.${hint}`);
}
try {
  await sendMail({
    to,
    subject: "SkillSwap test email",
    heading: "Your email settings work",
    paragraphs: ["This is a test message from your SkillSwap server."],
    button: "Open SkillSwap",
    url: getClientUrl(),
    footer: "Sent with npm run test-email.",
  });
  console.log(`✔ Sent to ${to}. Check the inbox (and the spam folder).`);
} catch (error) {
  stop(`Could not send: ${error.code || error.message}`);
}
process.exit(0);
