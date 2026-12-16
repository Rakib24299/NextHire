import crypto from 'crypto';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { generateTokenAndSetCookie } from '../utils/generateToken.js';
import { OtpVerification } from '../models/OtpVerification.js';
import { sendOtpEmail } from '../utils/mailer.js';
import bcrypt from 'bcryptjs';

/**
 * @desc    নতুন ইউজার রেজিস্ট্রেশন
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, role, companyName, company } = req.body;

    // ১. ভ্যালিডেশন
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.'
      });
    }

    const resolvedRole = role === 'employer' ? 'employer' : 'seeker';
    const resolvedCompanyName = String(companyName || company?.name || '').trim();

    if (resolvedRole === 'employer' && !resolvedCompanyName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your company name.'
      });
    }

    // ২. ইমেইল অলরেডি আছে কি না চেক করা
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address.'
      });
    }

    // ৩. নতুন ইউজার তৈরি
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: resolvedRole,
      company: resolvedRole === 'employer' ? { name: resolvedCompanyName } : undefined
    });

    // ৪. টোকেন জেনারেট ও কুকিতে পাঠানো
    const token = generateTokenAndSetCookie(res, user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        company: user.company
      },
      token
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while registering user.'
    });
  }
};

/**
 * @desc    Send a 6-digit OTP to email for signup verification
 * @route   POST /api/v1/auth/request-signup-otp
 * @access  Public
 */
export const requestSignupOtp = async (req, res) => {
  try {
    const { name, email, password, role, companyName, company } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();
    const resolvedRole = role === 'employer' ? 'employer' : 'seeker';
    const resolvedCompanyName = String(companyName || company?.name || '').trim();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
      });
    }

    if (resolvedRole === 'employer' && !resolvedCompanyName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your company name.'
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address. Please sign in.'
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otp, 10);

    await OtpVerification.deleteMany({ email: normalizedEmail, purpose: 'signup' });
    const otpDoc = await OtpVerification.create({
      email: normalizedEmail,
      otpHash,
      purpose: 'signup',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    let mailResult;
    try {
      mailResult = await sendOtpEmail(normalizedEmail, otp);
    } catch (mailError) {
      console.error('OTP Email Error:', mailError);
      await OtpVerification.findByIdAndDelete(otpDoc._id);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification code. Please try again.'
      });
    }

    const responseBody = {
      success: true,
      message: 'Verification code sent to your email.'
    };

    // Provide OTP in non-production when SMTP is not configured (local/demo testing)
    if (mailResult.devMode && process.env.NODE_ENV !== 'production') {
      responseBody.devOtp = otp;
    }

    res.status(200).json(responseBody);
  } catch (error) {
    console.error('Request Signup OTP Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while sending verification code.'
    });
  }
};

/**
 * @desc    Verify signup OTP and create the account
 * @route   POST /api/v1/auth/verify-signup-otp
 * @access  Public
 */
export const verifySignupOtp = async (req, res) => {
  try {
    const { name, email, password, role, companyName, company, otp } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();
    const resolvedRole = role === 'employer' ? 'employer' : 'seeker';
    const resolvedCompanyName = String(companyName || company?.name || '').trim();
    const code = String(otp || '').trim();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.'
      });
    }

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the verification code.'
      });
    }

    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: 'Verification code must be 6 digits.'
      });
    }

    if (resolvedRole === 'employer' && !resolvedCompanyName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your company name.'
      });
    }

    const otpDoc = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose: 'signup'
    }).sort({ createdAt: -1 });

    if (!otpDoc) {
      return res.status(400).json({
        success: false,
        message: 'No verification code found for this email. Please request a new code.'
      });
    }

    if (otpDoc.expiresAt < new Date()) {
      await OtpVerification.findByIdAndDelete(otpDoc._id);
      return res.status(400).json({
        success: false,
        message: 'Verification code expired. Please request a new code.'
      });
    }

    if (otpDoc.attempts >= 5) {
      await OtpVerification.findByIdAndDelete(otpDoc._id);
      return res.status(400).json({
        success: false,
        message: 'Too many failed attempts. Please request a new code.'
      });
    }

    const isValidOtp = await bcrypt.compare(code, otpDoc.otpHash);
    if (!isValidOtp) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code.'
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      await OtpVerification.deleteMany({ email: normalizedEmail, purpose: 'signup' });
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address. Please sign in.'
      });
    }

    await OtpVerification.deleteMany({ email: normalizedEmail, purpose: 'signup' });

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: resolvedRole,
      company: resolvedRole === 'employer' ? { name: resolvedCompanyName } : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Please sign in.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        company: user.company
      }
    });
  } catch (error) {
    console.error('Verify Signup OTP Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while verifying code.'
    });
  }
};

/**
 * @desc    Send a 6-digit OTP to email for password reset
 * @route   POST /api/v1/auth/request-password-reset-otp
 * @access  Public
 */
export const requestPasswordResetOtp = async (req, res) => {
  try {
    const normalizedEmail = String(req.body.email || '').toLowerCase().trim();

    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const genericMessage =
      'If an account with that email exists, a verification code has been sent.';

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(200).json({ success: true, message: genericMessage });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otp, 10);

    await OtpVerification.deleteMany({ email: normalizedEmail, purpose: 'password_reset' });
    const otpDoc = await OtpVerification.create({
      email: normalizedEmail,
      otpHash,
      purpose: 'password_reset',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    let mailResult;
    try {
      mailResult = await sendOtpEmail(normalizedEmail, otp);
    } catch (mailError) {
      console.error('OTP Email Error:', mailError);
      await OtpVerification.findByIdAndDelete(otpDoc._id);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification code. Please try again.'
      });
    }

    const responseBody = { success: true, message: genericMessage };

    if (mailResult.devMode && process.env.NODE_ENV !== 'production') {
      responseBody.devOtp = otp;
    }

    return res.status(200).json(responseBody);
  } catch (error) {
    console.error('Request Password Reset OTP Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while sending verification code.'
    });
  }
};

/**
 * @desc    Verify password reset OTP (marks it verified for the reset step)
 * @route   POST /api/v1/auth/verify-password-reset-otp
 * @access  Public
 */
export const verifyPasswordResetOtp = async (req, res) => {
  try {
    const normalizedEmail = String(req.body.email || '').toLowerCase().trim();
    const code = String(req.body.otp || '').trim();

    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address.'
      });
    }

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the verification code.'
      });
    }

    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: 'Verification code must be 6 digits.'
      });
    }

    const otpDoc = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose: 'password_reset'
    }).sort({ createdAt: -1 });

    if (!otpDoc) {
      return res.status(400).json({
        success: false,
        message: 'No verification code found for this email. Please request a new code.'
      });
    }

    if (otpDoc.expiresAt < new Date()) {
      await OtpVerification.findByIdAndDelete(otpDoc._id);
      return res.status(400).json({
        success: false,
        message: 'Verification code expired. Please request a new code.'
      });
    }

    if (otpDoc.attempts >= 5) {
      await OtpVerification.findByIdAndDelete(otpDoc._id);
      return res.status(400).json({
        success: false,
        message: 'Too many failed attempts. Please request a new code.'
      });
    }

    const isValidOtp = await bcrypt.compare(code, otpDoc.otpHash);
    if (!isValidOtp) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code.'
      });
    }

    otpDoc.verifiedAt = new Date();
    await otpDoc.save();

    return res.status(200).json({
      success: true,
      message: 'Code verified. Please set your new password.'
    });
  } catch (error) {
    console.error('Verify Password Reset OTP Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while verifying code.'
    });
  }
};

/**
 * @desc    Reset password after OTP verification
 * @route   POST /api/v1/auth/reset-password-with-otp
 * @access  Public
 */
export const resetPasswordWithOtp = async (req, res) => {
  try {
    const normalizedEmail = String(req.body.email || '').toLowerCase().trim();
    const newPassword = String(req.body.newPassword || '');

    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address.'
      });
    }

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a new password.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
      });
    }

    const otpDoc = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose: 'password_reset'
    }).sort({ createdAt: -1 });

    if (!otpDoc || !otpDoc.verifiedAt) {
      return res.status(400).json({
        success: false,
        message: 'Please verify the code first.'
      });
    }

    if (otpDoc.expiresAt < new Date()) {
      await OtpVerification.findByIdAndDelete(otpDoc._id);
      return res.status(400).json({
        success: false,
        message: 'Verification code expired. Please request a new code.'
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      await OtpVerification.deleteMany({ email: normalizedEmail, purpose: 'password_reset' });
      return res.status(400).json({
        success: false,
        message: 'Account not found for this email.'
      });
    }

    user.password = newPassword;
    await user.save();

    await OtpVerification.deleteMany({ email: normalizedEmail, purpose: 'password_reset' });

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please sign in.'
    });
  } catch (error) {
    console.error('Reset Password With OTP Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while resetting password.'
    });
  }
};

/**
 * @desc    ইউজার লগইন
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ১. ফিল্ড চেক
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    // ২. ইউজারকে খোঁজা
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // ৩. পাসওয়ার্ড ম্যাচ করা
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // ৪. টোকেন সেট করা
    const token = generateTokenAndSetCookie(res, user);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        company: user.company
      },
      token
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while logging in.'
    });
  }
};

/**
 * @desc    ইউজার লগআউট (কুকি ক্লিয়ার)
 * @route   POST /api/v1/auth/logout
 * @access  Public
 */
export const logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
};

/**
 * @desc    লগইন করা ইউজারের প্রোফাইল ডাটা পাওয়া
 * @route   GET /api/v1/auth/me
 * @access  Protected
 */
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Update logged-in user's profile or company info
 * @route   PUT /api/v1/auth/profile
 * @access  Protected
 */
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (req.body.name !== undefined && String(req.body.name).trim()) {
      user.name = String(req.body.name).trim();
    }

    if (req.body.profile && typeof req.body.profile === 'object') {
      const allowedProfile = [
        'avatar',
        'headline',
        'bio',
        'phone',
        'university',
        'degree',
        'major',
        'graduationYear',
        'experience',
        'resumeUrl',
        'facebookUrl',
        'linkedinUrl',
        'githubUrl',
        'portfolioUrl',
        'skills'
      ];
      for (const field of allowedProfile) {
        if (req.body.profile[field] !== undefined) {
          user.profile[field] = req.body.profile[field];
        }
      }
    }

    if (user.role === 'employer' && req.body.company && typeof req.body.company === 'object') {
      const allowedCompany = [
        'name',
        'logo',
        'description',
        'industry',
        'website',
        'location',
        'address',
        'size',
        'linkedinUrl',
        'twitterUrl'
      ];
      for (const field of allowedCompany) {
        if (req.body.company[field] !== undefined) {
          user.company[field] = req.body.company[field];
        }
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating profile.'
    });
  }
};

/**
 * @desc    Public company profile & its active jobs
 * @route   GET /api/v1/auth/company/:employerId
 * @access  Public
 */
export const getCompanyProfile = async (req, res) => {
  try {
    const { employerId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(employerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company ID format.'
      });
    }

    const employer = await User.findOne({ _id: employerId, role: 'employer' }).select(
      'name company createdAt'
    );
    if (!employer) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found.'
      });
    }

    const activeJobs = await Job.find({
      employerId,
      status: 'active',
      $or: [
        { deadline: null },
        { deadline: { $exists: false } },
        { deadline: { $gte: new Date() } }
      ]
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        employerId: employer._id,
        contactName: employer.name,
        company: employer.company,
        activeJobs
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching company profile.'
    });
  }
};

/**
 * @desc    Request password reset token
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address.'
      });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      // Generic response to prevent email enumeration
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been generated.'
      });
    }

    // Invalidate previous unused tokens for this user
    await PasswordResetToken.updateMany(
      { user: user._id, usedAt: null },
      { usedAt: new Date() }
    );

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    await PasswordResetToken.create({
      user: user._id,
      hashedToken,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
    });

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${rawToken}`;
    console.log(`🔑 Password Reset Link for ${user.email}: ${resetUrl}`);

    const responseBody = {
      success: true,
      message: 'If an account with that email exists, a password reset link has been generated.'
    };

    // Provide reset token in non-production for local/demo testing without SMTP
    if (process.env.NODE_ENV !== 'production') {
      responseBody.demoResetToken = rawToken;
    }

    res.status(200).json(responseBody);
  } catch (error) {
    console.error('Forgot Password Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while generating reset token.'
    });
  }
};

/**
 * @desc    Reset password using token
 * @route   POST /api/v1/auth/reset-password/:token
 * @access  Public
 */
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
      });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const tokenDoc = await PasswordResetToken.findOne({
      hashedToken,
      usedAt: null,
      expiresAt: { $gt: new Date() }
    });

    if (!tokenDoc) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.'
      });
    }

    const user = await User.findById(tokenDoc.user).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }

    user.password = password;
    await user.save();

    tokenDoc.usedAt = new Date();
    await tokenDoc.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while resetting password.'
    });
  }
};
