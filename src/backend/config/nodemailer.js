const nodemailer = require('nodemailer');

/**
 * Creates a fresh Gmail transporter.
 * Called lazily so dotenv has already loaded the env vars.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

module.exports = createTransporter;
