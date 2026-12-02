import nodemailer from 'nodemailer';
import { env, hasSmtpConfig } from './env.js';

let transporter = null;

if (hasSmtpConfig()) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

export async function sendMailSafe({ to, subject, html, text }) {
  if (!to || !subject) return { skipped: true };

  if (!transporter) {
    console.log(`[Mailer Preview] To: ${to} | Subject: ${subject}`);
    return { previewed: true };
  }

  try {
    const info = await transporter.sendMail({
      from: env.MAIL_FROM,
      to,
      subject,
      html,
      text,
    });
    return { messageId: info.messageId };
  } catch (err) {
    console.warn('[Mailer] Failed to dispatch email:', err.message);
    return { error: err.message };
  }
}
