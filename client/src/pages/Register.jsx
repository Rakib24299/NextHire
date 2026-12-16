import { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Briefcase, UserCheck, Building2, CheckCircle2 } from 'lucide-react';

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('seeker');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState('details');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  useEffect(() => {
    if (!showSuccessPopup) return;
    const timer = setTimeout(() => navigate('/login'), 2500);
    return () => clearTimeout(timer);
  }, [showSuccessPopup, navigate]);

  // Redirect if already authenticated
  if (user) {
    return (
      <Navigate
        to={user.role === 'employer' ? '/employer/dashboard' : '/seeker/dashboard'}
        replace
      />
    );
  }

  const requestOtp = async () => {
    const res = await api.post('/auth/request-signup-otp', {
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      companyName: role === 'employer' ? companyName.trim() : '',
    });
    return res.data;
  };

  const handleSubmit = async (e) => {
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
      const res = await api.post('/auth/verify-signup-otp', {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        companyName: role === 'employer' ? companyName.trim() : '',
        otp,
      });
      if (res.data.success) {
        setShowSuccessPopup(true);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white border border-slate-200">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Create Account
          </h1>
          <p className="text-xs text-slate-500 mt-1.5">
            Join NextHire as a candidate or employer
          </p>
        </div>

        {/* Role Switcher Tabs (Flush, No Gap) */}
        {step === 'details' && (
        <div className="flex border-b border-slate-200 divide-x divide-slate-200">
          <button
            type="button"
            onClick={() => setRole('seeker')}
            className={`flex-1 py-3.5 px-4 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              role === 'seeker'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Looking for a Job</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('employer')}
            className={`flex-1 py-3.5 px-4 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              role === 'employer'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Hiring Talent</span>
          </button>
        </div>
        )}

        {/* Registration Form / OTP Verification */}
        {step === 'details' ? (
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 border-b border-slate-200">
          <div>
            <label
              htmlFor="register-name"
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
            >
              {role === 'employer' ? 'Full Name / HR Name' : 'Full Name'}
            </label>
            <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="register-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'employer' ? 'e.g. Sarah Ahmed' : 'e.g. Tanvir Hasan'}
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          {role === 'employer' && (
            <div>
              <label
                htmlFor="register-company"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Company Name <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  id="register-company"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. NextHire Tech"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
            >
              Email Address
            </label>
            <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="register-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
            >
              Password
            </label>
            <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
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

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <span>{submitting ? 'Signing Up...' : 'Sign Up'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
        ) : (
          <div className="p-6 sm:p-8 space-y-5 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Check your email</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                We sent a 6-digit verification code to{' '}
                <span className="font-semibold text-slate-800">{email}</span>. Enter it below to
                finish creating your account.
              </p>
            </div>

            {devOtp && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs text-amber-800">
                Demo mode (email not configured): your code is{' '}
                <span className="font-bold">{devOtp}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label
                  htmlFor="register-otp"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
                >
                  Verification Code
                </label>
                <input
                  id="register-otp"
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
                <span>{submitting ? 'Verifying...' : 'Verify & Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Back to details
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

        {/* Footer Link */}
        <div className="p-6 sm:px-8 text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-slate-900 hover:text-slate-600">
            Sign In
          </Link>
        </div>

        {showSuccessPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-8 text-center shadow-2xl">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-600 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 mb-2">Verification Complete</h2>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">
                Your account has been created successfully. You will be redirected to the login
                page shortly.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full py-3 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Go to Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
