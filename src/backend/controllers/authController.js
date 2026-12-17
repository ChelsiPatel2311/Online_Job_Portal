const User = require('../models/User');
const bcrypt = require('bcryptjs');
const generateOtp = require('../utils/generateOtp');
const sendEmail = require('../utils/sendEmail');
const generateToken = require('../utils/generateToken');
const sendResponse = require('../utils/responseHandler');

// ─── Email Templates ──────────────────────────────────────────────────────────

const otpEmailTemplate = (otp, purpose = 'Email Verification') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>OTP Verification</title>
  <style>
    body{margin:0;padding:0;background:#f0f4ff;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif}
    .wrapper{max-width:520px;margin:30px auto;padding:0 16px}
    .card{background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 32px rgba(102,126,234,0.15)}
    .header{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:36px 28px;text-align:center}
    .header-title{color:white;font-size:26px;font-weight:800;margin:0;letter-spacing:-0.5px}
    .header-sub{color:rgba(255,255,255,0.85);font-size:14px;margin:8px 0 0}
    .body{padding:36px 32px}
    .greeting{color:#1a1a2e;font-size:16px;font-weight:600;margin-bottom:8px}
    .desc{color:#555;font-size:14px;line-height:1.7;margin-bottom:28px}
    .otp-wrapper{background:linear-gradient(135deg,#f0f0ff,#e8eaf6);border:2px dashed #667eea;border-radius:14px;padding:28px;text-align:center;margin:0 0 28px}
    .otp-label{color:#667eea;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:12px}
    .otp-code{font-size:48px;font-weight:900;letter-spacing:14px;color:#1a1a2e;font-family:'Courier New',monospace;line-height:1}
    .otp-validity{color:#888;font-size:13px;margin-top:12px}
    .validity-badge{display:inline-block;background:#fff3e0;color:#e65100;border-radius:20px;padding:4px 14px;font-size:12px;font-weight:700;margin-top:8px}
    .warning{background:#ffebee;border-left:4px solid #ef5350;border-radius:8px;padding:12px 16px;margin-bottom:24px;color:#c62828;font-size:13px}
    .steps{background:#f8f9ff;border-radius:10px;padding:16px 20px;margin-bottom:24px}
    .steps-title{color:#333;font-size:13px;font-weight:700;margin-bottom:10px}
    .step{display:flex;align-items:center;gap:10px;margin-bottom:6px;color:#555;font-size:13px}
    .step-num{background:#667eea;color:white;border-radius:50%;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0}
    .footer{background:#f8f9ff;padding:18px;text-align:center;color:#aaa;font-size:12px;border-top:1px solid #eee}
    .brand{color:#667eea;font-weight:700}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <div class="header-title">JobPortal</div>
        <div class="header-sub">SRIMCA, Uka Tarsadia University</div>
      </div>
      <div class="body">
        <div class="greeting">Email Verification Required</div>
        <div class="desc">To complete your <strong>${purpose}</strong>, please use the OTP code below. Enter it in the verification screen within 10 minutes.</div>

        <div class="otp-wrapper">
          <div class="otp-label">Your One-Time Password</div>
          <div class="otp-code">${otp}</div>
          <div class="otp-validity">
            <span class="validity-badge">Valid for 10 minutes only</span>
          </div>
        </div>

        <div class="steps">
          <div class="steps-title">How to verify:</div>
          <div class="step"><span class="step-num">1</span> Go back to the registration page</div>
          <div class="step"><span class="step-num">2</span> Enter the 6-digit OTP shown above</div>
          <div class="step"><span class="step-num">3</span> Click "Verify OTP" to complete</div>
        </div>

        <div class="warning">
          <strong>Security Notice:</strong> Never share this OTP with anyone. JobPortal will never ask for your OTP. This code expires in 10 minutes.
        </div>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} <span class="brand">JobPortal</span> &mdash; SRIMCA, Uka Tarsadia University<br>
        If you did not request this, please ignore this email safely.
      </div>
    </div>
  </div>
</body>
</html>
`;
const register = async (req, res) => {
  try {
    const { fullName, email, password, role, dateOfBirth, workStatus } = req.body;

    // Validate required fields
    if (!fullName || !email || !password || !role) {
      return sendResponse(res, 400, false, 'fullName, email, password and role are required');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      if (!existingUser.isVerified) {
        // Resend OTP for unverified user
        const otp = generateOtp();
        existingUser.otp = otp;
        existingUser.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
        await existingUser.save();
        await sendEmail(email, 'Email Verification OTP — JobPortal', otpEmailTemplate(otp));
        return sendResponse(res, 200, true, 'OTP resent to your email. Please verify.', {
          userId: existingUser._id,
          email: existingUser.email,
        });
      }
      return sendResponse(res, 400, false, 'An account with this email already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate OTP
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = new User({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      dateOfBirth,
      workStatus,
      otp,
      otpExpiry,
      isVerified: false,
    });

    await user.save();

    // Always log OTP to console for easy testing
    console.log(`\n🔐 OTP for ${email}: ${otp}  (expires in 10 min)\n`);

    // Send OTP email
    const emailSent = await sendEmail(
      email,
      'Email Verification OTP — JobPortal',
      otpEmailTemplate(otp)
    );

    if (!emailSent) {
      console.warn(`\n${'='.repeat(50)}`);
      console.warn(`⚠️  EMAIL FAILED — Use this OTP manually:`);
      console.warn(`   Email : ${email}`);
      console.warn(`   OTP   : ${otp}`);
      console.warn(`${'='.repeat(50)}\n`);
    }

    // Always return OTP in response so frontend can display it on screen
    const responseData = {
      userId: user._id,
      email:  user.email,
      devOtp: otp,
    };

    sendResponse(res, 201, true, 'Registration successful! OTP sent to your email.', responseData);
  } catch (error) {
    console.error('Register error:', error.message);
    // Return the actual validation error message
    const message = error.name === 'ValidationError'
      ? Object.values(error.errors).map(e => e.message).join(', ')
      : error.message;
    sendResponse(res, 500, false, message);
  }
};

// ─── Verify OTP ───────────────────────────────────────────────────────────────
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return sendResponse(res, 400, false, 'Email and OTP are required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+otp +otpExpiry');
    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }

    if (user.isVerified) {
      return sendResponse(res, 400, false, 'Email is already verified');
    }

    if (!user.otp || user.otp !== otp.toString()) {
      return sendResponse(res, 400, false, 'Invalid OTP. Please check and try again.');
    }

    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      return sendResponse(res, 400, false, 'OTP has expired. Please request a new one.');
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    sendResponse(res, 200, true, 'Email verified successfully! You can now login.', {
      userId: user._id,
      email: user.email,
    });
  } catch (error) {
    console.error('VerifyOtp error:', error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendResponse(res, 400, false, 'Email and password are required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return sendResponse(res, 401, false, 'Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return sendResponse(res, 401, false, 'Invalid email or password');
    }

    if (!user.isVerified) {
      return sendResponse(res, 401, false, 'Please verify your email before logging in');
    }

    if (!user.isActive) {
      return sendResponse(res, 401, false, 'Your account has been deactivated. Contact support.');
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, user.role);

    sendResponse(res, 200, true, 'Login successful', {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Forgot Password ──────────────────────────────────────────────────────────
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendResponse(res, 400, false, 'Email is required');
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Don't reveal if email exists — security best practice
      return sendResponse(res, 200, true, 'If this email is registered, an OTP has been sent.');
    }

    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // Always log OTP to console for easy testing
    console.log(`\n🔐 Password Reset OTP for ${email}: ${otp}  (expires in 10 min)\n`);

    await sendEmail(
      email,
      'Password Reset OTP — JobPortal',
      otpEmailTemplate(otp, 'Password Reset')
    );

    sendResponse(res, 200, true, 'OTP sent to your email for password reset.', {
      email: user.email,
    });
  } catch (error) {
    console.error('ForgotPassword error:', error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return sendResponse(res, 400, false, 'Email, OTP and new password are required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+otp +otpExpiry');
    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }

    if (!user.otp || user.otp !== otp.toString()) {
      return sendResponse(res, 400, false, 'Invalid OTP');
    }

    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      return sendResponse(res, 400, false, 'OTP has expired. Please request a new one.');
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    sendResponse(res, 200, true, 'Password reset successfully. You can now login.');
  } catch (error) {
    console.error('ResetPassword error:', error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Resend OTP ───────────────────────────────────────────────────────────────
const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendResponse(res, 400, false, 'Email is required');
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }

    if (user.isVerified) {
      return sendResponse(res, 400, false, 'Email is already verified');
    }

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    // Always log OTP to console for easy testing
    console.log(`\n🔐 Resend OTP for ${email}: ${otp}  (expires in 10 min)\n`);

    await sendEmail(
      email,
      'Email Verification OTP — JobPortal',
      otpEmailTemplate(otp)
    );

    const resendData = { devOtp: otp };

    sendResponse(res, 200, true, 'New OTP sent to your email.', resendData);
  } catch (error) {
    console.error('ResendOtp error:', error);
    sendResponse(res, 500, false, error.message);
  }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    sendResponse(res, 200, true, 'Logged out successfully');
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  register,
  verifyOtp,
  login,
  forgotPassword,
  resetPassword,
  resendOtp,
  logout,
};
