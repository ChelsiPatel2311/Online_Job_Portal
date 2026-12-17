const nodemailer = require('nodemailer');

/**
 * Send email — uses Gmail SMTP if credentials are set in .env,
 * otherwise falls back to Ethereal (dev preview).
 */

// ── Build transporter once ────────────────────────────────────────────────────
let _transporter = null;
let _mode = 'ethereal';

const createEtherealTransporter = async () => {
  const testAccount = await nodemailer.createTestAccount();
  const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
  console.log('📧 Email mode: Ethereal (dev preview — check console for preview URL)');
  return transporter;
};

const getTransporter = async () => {
  if (_transporter) return { transporter: _transporter, mode: _mode };

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (user && pass && user.includes('@')) {
    // Try Gmail SMTP first
    const gmailTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    try {
      await gmailTransporter.verify();
      _transporter = gmailTransporter;
      _mode = 'gmail';
      console.log(`📧 Email mode: Gmail SMTP (${user})`);
    } catch (err) {
      // Gmail credentials invalid — fall back to Ethereal silently
      console.warn(`⚠️  Gmail SMTP failed (${err.message.split('\n')[0]})`);
      console.warn('📧 Falling back to Ethereal dev email — emails will show as preview URLs in console.');
      _transporter = await createEtherealTransporter();
      _mode = 'ethereal';
    }
  } else {
    // No credentials — use Ethereal
    _transporter = await createEtherealTransporter();
    _mode = 'ethereal';
  }

  return { transporter: _transporter, mode: _mode };
};

// ── Main send function ────────────────────────────────────────────────────────
const sendEmail = async (to, subject, html) => {
  try {
    const { transporter, mode } = await getTransporter();

    const fromAddr = mode === 'gmail'
      ? `"JobPortal SRIMCA" <${process.env.EMAIL_USER}>`
      : `"JobPortal" <noreply@jobportal.dev>`;

    const info = await transporter.sendMail({
      from: fromAddr,
      to,
      subject,
      html,
    });

    if (mode === 'ethereal') {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('\n' + '='.repeat(65));
      console.log(`📧 EMAIL SENT (Ethereal preview) → ${to}`);
      console.log(`   Subject : ${subject}`);
      console.log(`   Preview : ${previewUrl}`);
      console.log('='.repeat(65) + '\n');
    } else {
      console.log(`📧 Email sent via Gmail → ${to} | Subject: ${subject}`);
    }

    return true;
  } catch (err) {
    console.error(`❌ Email failed to ${to}: ${err.message}`);
    return false;
  }
};

// ── Verify on startup ─────────────────────────────────────────────────────────
const verifyTransporter = async () => {
  try {
    const { mode } = await getTransporter();
    if (mode === 'gmail') {
      console.log('✅ Gmail SMTP connection verified');
    } else {
      console.log('✅ Email ready (Ethereal dev mode)');
    }
  } catch (err) {
    console.warn(`⚠️  Email setup warning: ${err.message}`);
    _transporter = null;
  }
};

module.exports = sendEmail;
module.exports.verifyTransporter = verifyTransporter;
