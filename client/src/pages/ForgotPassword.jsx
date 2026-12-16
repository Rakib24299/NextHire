import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, ArrowRight } from 'lucide-react';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState('email'); // email | otp | password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const requestOtp = async () => {
    const res = await api.post('/auth/request-password-reset-otp', {
      email: email.trim(),
    });
    return res.data;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const data = await requestOtp();
      setDevOtp(data.devOtp || '');
      setOtp('');
      setStep('otp');
      setResendIn(30);
      toast.success(data.message || 'Verification code sent to your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setSubmitting(true);
      const data = await requestOtp();
      setDevOtp(data.devOtp || '');
      setOtp('');
      setResendIn(30);
      toast.success(data.message || 'A new verification code was sent.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/auth/verify-password-reset-otp', {
        email: email.trim(),
        otp,
      });
      if (res.data.success) {
        setStep('password');
        toast.success(res.data.message || 'Code verified. Please set your new password.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/auth/reset-password-with-otp', {
        email: email.trim(),
        newPassword,
      });
      if (res.data.success) {
        toast.success(res.data.message || 'Password changed successfully!');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  const subtitle =
    step === 'email'
      ? 'Enter your email to receive a verification code.'
      : step === 'otp'
        ? 'Enter the 6-digit code sent to your email.'
        : 'Set a new password for your NextHire account.';

  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white border border-slate-200">
        <div className="p-6 sm:p-8 border-b border-slate-200">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Forgot Password
          </h1>
          <p className="text-xs text-slate-500 mt-1.5">{subtitle}</p>
        </div>

        {step === 'email' && (
          <form onSubmit={handleSendOtp} className="p-6 sm:p-8 space-y-5 border-b border-slate-200">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Email Address
              </label>
              <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{submitting ? 'Sending...' : 'Send OTP'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {step === 'otp' && (
          <div className="p-6 sm:p-8 space-y-5 border-b border-slate-200">
            <p className="text-xs text-slate-500 leading-relaxed">
              We sent a 6-digit verification code to{' '}
              <span className="font-semibold text-slate-800">{email}</span>. Enter it below to
              continue.
            </p>

            {devOtp && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs text-amber-800">
                Demo mode (email not configured): your code is{' '}
                <span className="font-bold">{devOtp}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label
                  htmlFor="reset-otp"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
                >
                  Verification Code
                </label>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit code"
                  className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-center text-lg font-bold tracking-[0.3em] text-slate-900 placeholder:text-slate-400 placeholder:font-normal placeholder:tracking-normal focus:outline-none focus:border-slate-400"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <span>{submitting ? 'Verifying...' : 'Verify Code'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep('email')}
                className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Back to email
              </button>
              <button
                type="button"
                disabled={resendIn > 0 || submitting}
                onClick={handleResendOtp}
                className="font-semibold text-blue-600 hover:text-blue-800 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
              >
                {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
              </button>
            </div>
          </div>
        )}

        {step === 'password' && (
          <form
            onSubmit={handleResetPassword}
            className="p-6 sm:p-8 space-y-5 border-b border-slate-200"
          >
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                New Password
              </label>
              <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Confirm New Password
              </label>
              <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{submitting ? 'Updating...' : 'Reset Password'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="p-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-600"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
