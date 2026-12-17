const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  register,
  verifyOtp,
  resendOtp,
  login,
  forgotPassword,
  resetPassword,
  logout,
} = require('../controllers/authController');

const router = express.Router();

// Public routes
router.post('/register',        register);
router.post('/verify-otp',      verifyOtp);
router.post('/resend-otp',      resendOtp);
router.post('/login',           login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password',  resetPassword);

// Protected routes
router.post('/logout', authMiddleware, logout);

module.exports = router;
