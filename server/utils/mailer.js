import nodemailer from 'nodemailer';

// Gmail SMTP. Needs SMTP_USER (the Gmail address) and SMTP_PASS (a Gmail App Password).
const IS_PROD = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;

let transporter;
const getTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  transporter ??= nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS.replace(/\s+/g, '') },
  });
  return transporter;
};

export const mailConfigured = () => !!getTransporter() || !IS_PROD;

// Public site address used in emailed links. Set APP_URL, or Vercel provides its production domain.
export const appUrl = () =>
  (process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    'http://localhost:5173').replace(/\/+$/, '');

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendPasswordResetEmail({ to, name, link }) {
  const t = getTransporter();
  if (!t) {
    // Local development without SMTP: print the link instead of emailing it.
    console.log(`[dev] Password reset link for ${to}: ${link}`);
    return;
  }
  const first = escapeHtml(String(name).split(' ')[0]);
  await t.sendMail({
    from: `"EduAdmin" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Reset your EduAdmin password',
    text: `Hi ${name},\n\nWe received a request to reset your EduAdmin student password.\nOpen this link to choose a new password (valid for 1 hour):\n\n${link}\n\nIf you didn't ask for this, you can ignore this email; your password stays the same.\n`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0f172a">
        <h2 style="margin:0 0 16px">Reset your password</h2>
        <p>Hi ${first},</p>
        <p>We received a request to reset your EduAdmin student password. Click the button below to choose a new one. The link is valid for <b>1 hour</b>.</p>
        <p style="margin:28px 0">
          <a href="${escapeHtml(link)}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Reset password</a>
        </p>
        <p style="font-size:13px;color:#64748b">If the button doesn't work, copy this link into your browser:<br>${escapeHtml(link)}</p>
        <p style="font-size:13px;color:#64748b">If you didn't ask for this, ignore this email. Your password stays the same.</p>
      </div>`,
  });
}
