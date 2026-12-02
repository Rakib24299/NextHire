import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Mail, ArrowLeft, ArrowRight } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState('');
  const [demoToken, setDemoToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      if (res.data.success) {
        setSentMessage(res.data.message);
        setDemoToken(res.data.demoResetToken || '');
        toast.success('Reset instructions generated.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white border border-slate-200">
        <div className="p-6 sm:p-8 border-b border-slate-200">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Forgot Password
          </h1>
          <p className="text-xs text-slate-500 mt-1.5">
            Enter your email to receive a password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 border-b border-slate-200">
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
            <span>{submitting ? 'Generating...' : 'Send Reset Link'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {sentMessage && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2">
              <p className="font-semibold">{sentMessage}</p>
              {demoToken && (
                <Link
                  to={`/reset-password/${demoToken}`}
                  className="inline-flex items-center gap-1 font-bold text-blue-700 underline"
                >
                  Open Password Reset Page (Dev Mode)
                </Link>
              )}
            </div>
          )}
        </form>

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
