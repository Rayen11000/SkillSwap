// Emails through SMTP (Gmail in our case). Without SMTP settings, development prints the link in the terminal instead.
import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
const isProduction = process.env.NODE_ENV === "production";

export const MAIL_SETTINGS = { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM };
export const isMailConfigured = () => Object.values(MAIL_SETTINGS).every(Boolean);
// Verification and password reset need a way to send links. In production that means real email.
export const canSendLinks = () => isMailConfigured() || !isProduction;

const transport = isMailConfigured()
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

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Inline styles and a table layout, because email programs ignore most CSS.
function renderHtml({ heading, paragraphs, button, url, footer }) {
  const font = "font-family:Arial,Helvetica,sans-serif;color:#1C1A17;";
  const body = paragraphs.map((p) => `<p style="${font}font-size:16px;line-height:1.6;margin:0 0 16px;">${escapeHtml(p)}</p>`).join("");
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(heading)}</title></head>
<body style="margin:0;padding:0;background:#FAF8F4;">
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

const renderText = ({ heading, paragraphs, button, url, footer }) =>
  ["SkillSwap", heading, ...paragraphs, `${button}:\n${url}`, footer].join("\n\n");

// Addresses that can't receive mail (demo users): sending would only bounce.
const isReservedAddress = (email) => /\.(test|example|invalid|localhost)$/i.test(email);

// message: { to, subject, heading, paragraphs: string[], button, url, footer }
export async function sendMail(message) {
  if (transport && !isReservedAddress(message.to)) {
    await transport.sendMail({
      from: MAIL_FROM,
      to: { address: message.to, name: "" },
      subject: message.subject,
      text: renderText(message),
      html: renderHtml(message),
    });
    return;
  }
  // Development only: the link is secret, so a public site never prints it.
  if (!isProduction) console.log(`\n✉ ${message.subject} (to ${message.to}, not sent by email)\n  ${message.url}\n`);
}

export const checkConnection = () => transport.verify();

const firstName = (user) => user.name.split(" ")[0];
const IGNORE = "If you didn't ask for this, you can ignore this email.";

export const sendVerifyEmail = (user, token) =>
  sendMail({
    to: user.email,
    subject: "Confirm your email for SkillSwap",
    heading: `Welcome, ${firstName(user)}`,
    paragraphs: ["Confirm your email address to start swiping, sending requests and chatting.", "The link works for 24 hours."],
    button: "Confirm my email",
    url: `${getClientUrl()}/#verify=${token}`,
    footer: IGNORE,
  });

export const sendResetEmail = (user, token) =>
  sendMail({
    to: user.email,
    subject: "Reset your SkillSwap password",
    heading: "Choose a new password",
    paragraphs: [`Hi ${firstName(user)}, someone asked to reset the password of this SkillSwap account.`, "The link works for 1 hour and only once."],
    button: "Reset my password",
    url: `${getClientUrl()}/#reset=${token}`,
    footer: `${IGNORE} Your password stays the same.`,
  });
