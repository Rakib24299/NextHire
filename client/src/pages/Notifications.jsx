import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Bell, CheckCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        if (!cancelled && res.data.success) {
          setNotifications(res.data.data || []);
          setUnreadCount(res.data.unreadCount || 0);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load notifications.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadNotifications();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleMarkRead = async (id) => {
    try {
      const res = await api.patch(`/notifications/${id}/read`);
      if (res.data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch {
      toast.error('Failed to mark notification as read.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await api.patch('/notifications/read-all');
      if (res.data.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
        toast.success('All notifications marked as read.');
      }
    } catch {
      toast.error('Failed to update notifications.');
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-4xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Activity Feed
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Notifications {unreadCount > 0 ? `(${unreadCount} unread)` : ''}
            </h1>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-blue-600" />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>

        {/* List */}
        {loading ? (
          <div className="divide-y divide-slate-200">
            {[1, 2, 3].map((n) => (
              <div key={n} className="p-6 animate-pulse space-y-2">
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-red-600 mb-4">{error}</p>
            <button
              onClick={() => {
                setLoading(true);
                setReloadTick((t) => t + 1);
              }}
              className="px-6 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Bell className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">No notifications yet</h3>
            <p className="text-xs text-slate-500">
              Updates about your applications and job postings will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {notifications.map((item) => {
              const targetLink = item.relatedJob
                ? `/jobs/${item.relatedJob}`
                : user?.role === 'employer'
                  ? '/employer/dashboard'
                  : '/seeker/dashboard';

              return (
                <div
                  key={item._id}
                  className={`p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    item.isRead ? 'bg-white' : 'bg-blue-50/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <span className="text-[11px] text-slate-400">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{item.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!item.isRead && (
                      <button
                        onClick={() => handleMarkRead(item._id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Mark Read</span>
                      </button>
                    )}

                    <Link
                      to={targetLink}
                      onClick={() => {
                        if (!item.isRead) handleMarkRead(item._id);
                      }}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
