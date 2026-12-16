import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  getCompanyProfile,
  forgotPassword,
  resetPassword,
  requestSignupOtp,
  verifySignupOtp,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
  resetPasswordWithOtp
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { createRateLimiter } from '../middlewares/rateLimitMiddleware.js';

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 30 });

router.post('/register', authLimiter, register);
router.post('/request-signup-otp', authLimiter, requestSignupOtp);
router.post('/verify-signup-otp', authLimiter, verifySignupOtp);
router.post('/request-password-reset-otp', authLimiter, requestPasswordResetOtp);
router.post('/verify-password-reset-otp', authLimiter, verifyPasswordResetOtp);
router.post('/reset-password-with-otp', authLimiter, resetPasswordWithOtp);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/company/:employerId', getCompanyProfile);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPassword);

export default router;
