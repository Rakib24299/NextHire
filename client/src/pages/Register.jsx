import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Briefcase, UserCheck, Building2 } from 'lucide-react';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('seeker');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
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
    const res = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      companyName: role === 'employer' ? companyName.trim() : '',
    });
    setSubmitting(false);

    if (res?.success) {
      navigate(res.user.role === 'employer' ? '/employer/dashboard' : '/seeker/dashboard');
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

        {/* Registration Form */}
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
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Link */}
        <div className="p-6 sm:px-8 text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-slate-900 hover:text-slate-600">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
