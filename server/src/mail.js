// Emails. Which way they go is decided once, from server/.env:
//   1. RESEND_API_KEY set     -> Resend (HTTPS API, no extra package)
//   2. SMTP settings complete -> SMTP (Gmail with an app password in our case)
//   3. neither                -> development prints the link in the terminal; production can't send links
// MAIL_FROM is the sender for both providers. Secrets (API key, SMTP password) are never printed.
import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM, RESEND_API_KEY } = process.env;
const isProduction = process.env.NODE_ENV === "production";
const RESEND_URL = "https://api.resend.com/emails";
const SEND_TIMEOUT = 15_000;

const SMTP_SETTINGS = { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS };

// "resend" | "smtp" | null. Resend wins as soon as its key is set, even if SMTP is filled in too.
export const MAIL_PROVIDER = RESEND_API_KEY ? "resend" : Object.values(SMTP_SETTINGS).every(Boolean) ? "smtp" : null;

// Names of the settings still missing for the chosen provider (names only, never values).
export function getMissingSettings() {
  const needed = MAIL_PROVIDER === "resend" ? { RESEND_API_KEY, MAIL_FROM } : { ...SMTP_SETTINGS, MAIL_FROM };
  return Object.entries(needed).filter(([, value]) => !value).map(([name]) => name);
}
export const isMailConfigured = () => MAIL_PROVIDER !== null && getMissingSettings().length === 0;
// Verification and password reset need a way to send links. In production that means real email.
export const canSendLinks = () => isMailConfigured() || !isProduction;

const transport =
  MAIL_PROVIDER === "smtp" && isMailConfigured()
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: SMTP_SECURE === "true", // true for port 465, false for 587 (which then switches to TLS)
        requireTLS: SMTP_SECURE !== "true" && isProduction,
        // Gmail shows app passwords in groups of four; the spaces aren't part of it.
        auth: { user: SMTP_USER, pass: SMTP_HOST === "smtp.gmail.com" ? SMTP_PASS.replace(/\s/g, "") : SMTP_PASS },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
        disableFileAccess: true,
        disableUrlAccess: true,
      })
    : null;

export const getClientUrl = () => (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");

// Every link in an email points at our own site (CLIENT_URL): no shorteners or other domains,
// which spam filters distrust. A link that doesn't is a bug, so sending stops.
function checkOwnLink(url) {
  const base = getClientUrl();
  if (url !== base && !url.startsWith(`${base}/`)) throw new Error("Email links must start with CLIENT_URL.");
}

// The sender's address, without the display name: "SkillSwap <hi@x.com>" -> "hi@x.com".
const senderAddress = () => (MAIL_FROM || "").replace(/^.*<([^>]+)>\s*$/, "$1").trim().toLowerCase();

// Problems worth knowing about at startup. Mentions setting names only.
export function getMailWarnings() {
  const warnings = [];
  const missing = getMissingSettings();
  if (MAIL_PROVIDER && missing.length > 0) warnings.push(`${MAIL_PROVIDER === "resend" ? "Resend" : "SMTP"} is missing ${missing.join(", ")} in server/.env.`);
  const domain = senderAddress().split("@")[1] || "";
  if (MAIL_PROVIDER === "resend" && /^(gmail|googlemail|outlook|hotmail|yahoo|icloud)\./.test(domain)) {
    warnings.push(`MAIL_FROM uses ${domain}: Resend can only send from a domain you verified (or onboarding@resend.dev for tests).`);
  }
  if (MAIL_PROVIDER === "smtp" && SMTP_HOST === "smtp.gmail.com" && domain && domain !== "gmail.com" && domain !== "googlemail.com") {
    warnings.push("With Gmail SMTP, MAIL_FROM should be your Gmail address, or Gmail rewrites the sender.");
  }
  if (isProduction && isMailConfigured()) {
    const base = getClientUrl();
    if (!process.env.CLIENT_URL || /localhost|127\.0\.0\.1/.test(base)) warnings.push("CLIENT_URL isn't set to the public site: email links would open localhost.");
    else if (!base.startsWith("https://")) warnings.push("CLIENT_URL should start with https:// on a public site.");
  }
  return warnings;
}

// One line for the server's startup output.
export function describeMail() {
  if (!isMailConfigured()) return isProduction ? "Email: not set up (confirmation and reset are off)" : "Email: not set up, links are printed here";
  return MAIL_PROVIDER === "resend" ? `Email: Resend, from ${senderAddress()}` : `Email: SMTP (${SMTP_HOST}), from ${senderAddress()}`;
}

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Inline styles and a table layout, because email programs ignore most CSS.
// The hidden first line is the preview text inboxes show next to the subject.
function renderHtml({ heading, paragraphs, button, url, footer, preview }) {
  const font = "font-family:Arial,Helvetica,sans-serif;color:#1C1A17;";
  const body = paragraphs.map((p) => `<p style="${font}font-size:16px;line-height:1.6;margin:0 0 16px;">${escapeHtml(p)}</p>`).join("");
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(heading)}</title></head>
<body style="margin:0;padding:0;background:#FAF8F4;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview || paragraphs[0] || heading)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F4;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
<tr><td style="${font}font-size:22px;font-weight:bold;padding:0 0 16px;color:#1F6F54;">SkillSwap</td></tr>
<tr><td style="background:#FFFFFF;border:1px solid #DDD9D1;border-radius:16px;padding:32px;">
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:28px;line-height:1.2;color:#1C1A17;margin:0 0 16px;">${escapeHtml(heading)}</h1>
${body}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td style="background:#1F6F54;border-radius:10px;">
<a href="${escapeHtml(url)}" style="display:inline-block;padding:14px 24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${escapeHtml(button)}</a>
</td></tr></table>
<p style="${font}font-size:13px;line-height:1.5;color:#6B655C;margin:0;">If the button doesn't work, copy this link into your browser:<br><a href="${escapeHtml(url)}" style="color:#1F6F54;word-break:break-all;">${escapeHtml(url)}</a></p>
</td></tr>
<tr><td style="${font}font-size:13px;line-height:1.5;color:#6B655C;padding:16px 0 0;">${escapeHtml(footer)}</td></tr>
</table></td></tr></table>
</body></html>`;
}

// The plain-text version: same words, the full link on its own line (never hidden behind a button).
const renderText = ({ heading, paragraphs, button, url, footer }) =>
  [heading, ...paragraphs, `${button}:\n${url}`, footer, "The SkillSwap team"].join("\n\n");

// Addresses that can't receive mail (demo users): sending would only bounce, which hurts the sender's reputation.
const isReservedAddress = (email) => /\.(test|example|invalid|localhost)$/i.test(email);

// Resend's HTTP API. Errors carry the status and Resend's message, never the key.
async function sendWithResend(mail) {
  let response;
  try {
    response = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json", "User-Agent": "skillswap-server" },
      body: JSON.stringify(mail),
      signal: AbortSignal.timeout(SEND_TIMEOUT),
    });
  } catch (error) {
    const reason = error.name === "TimeoutError" ? "timed out" : error.cause?.code || error.message;
    throw Object.assign(new Error(`Resend could not be reached (${reason}).`), { code: "RESEND_UNREACHABLE" });
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = `Resend refused the email (${response.status}${data?.name ? `, ${data.name}` : ""}): ${data?.message || response.statusText}`;
    throw Object.assign(new Error(message), { code: `RESEND_${response.status}` });
  }
}

// message: { to, subject, heading, paragraphs: string[], button, url, footer, preview? }
export async function sendMail(message) {
  checkOwnLink(message.url);
  if (isMailConfigured() && !isReservedAddress(message.to)) {
    const mail = { from: MAIL_FROM, to: message.to, subject: message.subject, text: renderText(message), html: renderHtml(message) };
    if (MAIL_PROVIDER === "resend") await sendWithResend({ ...mail, to: [message.to] });
    else await transport.sendMail({ ...mail, to: { address: message.to, name: "" } });
    return;
  }
  // Development only: the link is secret, so a public site never prints it.
  if (!isProduction) console.log(`\n✉ ${message.subject} (to ${message.to}, not sent by email)\n  ${message.url}\n`);
}

// SMTP: logs in without sending. Resend has no such check with a sending-only key: test-email just sends.
export const checkConnection = () => (transport ? transport.verify() : Promise.resolve());

const firstName = (user) => user.name.split(" ")[0];
const IGNORE = "If you didn't ask for this, you can ignore this email.";

export const sendVerifyEmail = (user, token) =>
  sendMail({
    to: user.email,
    subject: "Confirm your email for SkillSwap",
    preview: "One click and you can start swiping, sending requests and chatting.",
    heading: `Welcome, ${firstName(user)}`,
    paragraphs: ["Confirm your email address to start swiping, sending requests and chatting.", "The link works for 24 hours."],
    button: "Confirm my email",
    url: `${getClientUrl()}/#verify=${token}`,
    footer: `You're getting this because this address was used to create a SkillSwap account. ${IGNORE}`,
  });

export const sendResetEmail = (user, token) =>
  sendMail({
    to: user.email,
    subject: "Reset your SkillSwap password",
    preview: "Choose a new password. The link works for 1 hour.",
    heading: "Choose a new password",
    paragraphs: [`Hi ${firstName(user)}, someone asked to reset the password of this SkillSwap account.`, "The link works for 1 hour and only once."],
    button: "Reset my password",
    url: `${getClientUrl()}/#reset=${token}`,
    footer: `${IGNORE} Your password stays the same.`,
  });
