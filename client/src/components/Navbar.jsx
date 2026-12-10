import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Menu, X, ArrowUpRight, LogOut, Bell, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const loadNotifs = async () => {
      try {
        const res = await api.get('/notifications');
        if (!cancelled && res.data.success) {
          setNotifications((res.data.data || []).slice(0, 5));
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch {
        // Silent fail for background notification polling
      }
    };

    loadNotifs();
    const intervalId = setInterval(loadNotifs, 30000);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [user]);

  const handleLogout = async () => {
    setNotifOpen(false);
    setNotifications([]);
    setUnreadCount(0);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <Link
            to={
              user
                ? user.role === 'employer'
                  ? '/employer/dashboard'
                  : '/seeker/dashboard'
                : '/'
            }
            className="flex items-center gap-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
              <Briefcase className="w-5 h-5 text-blue-400" />
            </div>
            <div className="flex items-center">
              <span className="text-xl font-extrabold text-slate-900 tracking-tight">Next</span>
              <span className="text-xl font-extrabold text-blue-600 tracking-tight">Hire</span>
              <span className="w-2 h-2 rounded-full bg-blue-600 ml-1"></span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
            {user?.role === 'employer' ? (
              <>
                <Link
                  to="/employer/dashboard"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Home
                </Link>
                <Link
                  to="/history"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  History
                </Link>
                <Link
                  to="/about"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  About
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/jobs"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Explore Jobs
                </Link>
                <Link
                  to="/jobs?jobType=internship"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Internships
                </Link>
                <Link
                  to="/jobs?workplaceType=remote"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Remote Roles
                </Link>
                <Link
                  to="/about"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  About
                </Link>
              </>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2.5 relative">
                {user.role === 'seeker' && (
                  <>
                    <Link
                      to="/seeker/applications"
                      className="px-3.5 py-2 rounded-full border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-all bg-white"
                    >
                      Applied
                    </Link>
                    <Link
                      to="/seeker/saved-jobs"
                      className="px-3.5 py-2 rounded-full border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-all bg-white"
                    >
                      Saved
                    </Link>
                  </>
                )}

                {user.role !== 'employer' && (
                  <Link
                    to="/history"
                    className="px-3.5 py-2 rounded-full border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-all bg-white"
                  >
                    History
                  </Link>
                )}

                <Link
                  to="/profile"
                  className="w-9 h-9 rounded-full border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors bg-white flex items-center justify-center overflow-hidden"
                  title="Profile"
                >
                  {(user.role === 'employer' ? user.company?.logo : user.profile?.avatar) ? (
                    <img
                      src={user.role === 'employer' ? user.company.logo : user.profile.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </Link>

                {/* Notification Bell Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen(!notifOpen)}
                    className="relative p-2 rounded-full border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors bg-white cursor-pointer"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 shadow-xl z-50">
                      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">Notifications</span>
                        <Link
                          to="/notifications"
                          onClick={() => setNotifOpen(false)}
                          className="text-[11px] font-semibold text-blue-600 hover:text-slate-800"
                        >
                          View all
                        </Link>
                      </div>
                      <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="p-4 text-xs text-slate-500 text-center">
                            No notifications yet.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <Link
                              key={n._id}
                              to="/notifications"
                              onClick={() => setNotifOpen(false)}
                              className={`block p-3.5 hover:bg-slate-50 ${
                                !n.isRead ? 'bg-blue-50/40' : ''
                              }`}
                            >
                              <p className="text-xs font-bold text-slate-900">{n.title}</p>
                              <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                                {n.message}
                              </p>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-all"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-medium shadow-sm hover:shadow transition-all duration-200 group"
                >
                  <span>Sign Up</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile & Tablet Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile & Tablet Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-3">
          {user?.role !== 'employer' && (
            <>
              <Link
                to="/jobs"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Explore Jobs
              </Link>
              <Link
                to="/jobs?jobType=internship"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Internships
              </Link>
              <Link
                to="/jobs?workplaceType=remote"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Remote Roles
              </Link>
            </>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                {user.role === 'seeker' && (
                  <>
                    <Link
                      to="/seeker/applications"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                    >
                      Applied Jobs
                    </Link>
                    <Link
                      to="/seeker/saved-jobs"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                    >
                      Saved Jobs
                    </Link>
                  </>
                )}
                {user.role === 'employer' && (
                  <Link
                    to="/employer/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                  >
                    Home
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                >
                  Profile
                </Link>
                <Link
                  to="/notifications"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                >
                  Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                </Link>
                <Link
                  to="/history"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                >
                  Expired Jobs History
                </Link>
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                >
                  About
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2.5 rounded-full text-rose-600 hover:bg-rose-50 font-medium text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full bg-slate-900 text-white font-medium text-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
