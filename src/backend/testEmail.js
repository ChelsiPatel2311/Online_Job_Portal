const nodemailer = require('nodemailer');
require('dotenv').config();
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});
transporter.sendMail({
  from: `"JobPortal SRIMCA" <${process.env.EMAIL_USER}>`,
  to: process.env.EMAIL_USER,
  subject: 'TEST - JobPortal Email System Working',
  html: '<h2 style="color:#667eea">Email System Working!</h2><p>OTP and Shortlist emails will appear correctly in your mailbox.</p><p>Gmail: ' + process.env.EMAIL_USER + '</p>'
}, (err, info) => {
  if (err) { console.log('FAILED:', err.message); }
  else { console.log('EMAIL SENT! MessageId:', info.messageId); }
  process.exit(0);
});