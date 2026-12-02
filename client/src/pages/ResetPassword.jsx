import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post(`/auth/reset-password/${token}`, { password });
      if (res.data.success) {
        toast.success(res.data.message || 'Password reset successful!');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired reset link.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white border border-slate-200">
        <div className="p-6 sm:p-8 border-b border-slate-200">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Reset Password
          </h1>
          <p className="text-xs text-slate-500 mt-1.5">
            Choose a new password for your NextHire account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 border-b border-slate-200">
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            <span>{submitting ? 'Updating...' : 'Update Password'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="p-6 text-center text-xs text-slate-600">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-slate-900 hover:text-slate-600">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
