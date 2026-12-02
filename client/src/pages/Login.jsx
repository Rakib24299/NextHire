import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, UserCheck, Briefcase } from 'lucide-react';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already authenticated
  if (user) {
    return (
      <Navigate
        to={user.role === 'employer' ? '/employer/dashboard' : '/seeker/dashboard'}
        replace
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await login(email.trim(), password);
    setSubmitting(false);

    if (res?.success) {
      navigate(res.user.role === 'employer' ? '/employer/dashboard' : '/seeker/dashboard');
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white border border-slate-200">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Sign In
          </h1>
          <p className="text-xs text-slate-500 mt-1.5">
            Access your NextHire account
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 border-b border-slate-200">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
            >
              Email Address
            </label>
            <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="login-email"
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
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="login-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-blue-600 hover:text-slate-800"
              >
                Forgot password?
              </Link>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 bg-slate-50 focus-within:border-slate-400">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Autofill */}
        <div className="p-6 sm:px-8 bg-slate-50 border-b border-slate-200">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
            Quick Demo Login
          </p>
          <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => fillDemo('tanvir@gmail.com', 'password123')}
              className="flex-1 py-2.5 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Seeker Demo</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('hr@google.com', 'password123')}
              className="flex-1 py-2.5 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
              <span>Employer Demo</span>
            </button>
          </div>
        </div>

        {/* Footer Link */}
        <div className="p-6 sm:px-8 text-center text-xs text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-bold text-slate-900 hover:text-slate-600">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
