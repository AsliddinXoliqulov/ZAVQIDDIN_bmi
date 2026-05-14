/**
 * Nodemailer — parol tiklash xatlari.
 * SMTP sozlanmagan bo‘lsa, havola konsolga chiqariladi (localhost uchun).
 */
const nodemailer = require('nodemailer');

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user, pass },
  });
}

async function sendPasswordResetEmail(to, resetUrl) {
  const transport = buildTransport();
  const from = process.env.MAIL_FROM || '"Himoya tizimi" <noreply@localhost>';

  const html = `
    <div style="font-family:system-ui,sans-serif;line-height:1.5">
      <h2>Parolni tiklash</h2>
      <p>Siz parolni tiklash so‘rovi yubordingiz. Quyidagi havolani bosib yangi parol o‘rnating (2 soat ichida amal qiladi):</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Agar bu siz bo‘lmasangiz, xatni e’tiborsiz qoldiring.</p>
    </div>
  `;

  if (!transport) {
    console.log('\n[EMAIL] SMTP sozlanmagan. Parol tiklash havolasi:\n', resetUrl, '\n');
    return { ok: true, dev: true };
  }

  await transport.sendMail({
    from,
    to,
    subject: 'Parolni tiklash — Himoya jarayonlari tizimi',
    text: `Parolni tiklash: ${resetUrl}`,
    html,
  });
  return { ok: true, dev: false };
}

module.exports = { sendPasswordResetEmail };
