import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  MapPin,
  ExternalLink,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  ArrowRight,
  FileText,
} from 'lucide-react';

const STATUS_STYLES = {
  pending: {
    label: 'Pending',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  },
  reviewing: {
    label: 'Reviewing',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Eye,
  },
  shortlisted: {
    label: 'Shortlisted',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    badge: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
};

export default function SeekerDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadApplications = async () => {
      try {
        const res = await api.get('/applications/my-applications');
        if (!cancelled && res.data.success) {
          setApplications(res.data.data || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load your applications.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadApplications();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadTick((prev) => prev + 1);
  };

  const totalCount = applications.length;
  const pendingCount = applications.filter((a) => a.status === 'pending').length;
  const reviewingCount = applications.filter((a) => a.status === 'reviewing').length;
  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;

  const filteredApplications =
    statusFilter === 'all'
      ? applications
      : applications.filter((a) => a.status === statusFilter);

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-7xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Candidate Dashboard
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {user?.name || 'Candidate'}
            </h1>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
          >
            <span>Browse Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Stats Row (Flush, No Gap) */}
        <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 text-center">
          <div className="flex-1 py-5 px-4">
            <p className="text-2xl font-extrabold text-slate-900">{totalCount}</p>
            <p className="text-xs text-slate-500 mt-1">Total Applied</p>
          </div>
          <div className="flex-1 py-5 px-4">
            <p className="text-2xl font-extrabold text-amber-600">{pendingCount}</p>
            <p className="text-xs text-slate-500 mt-1">Pending</p>
          </div>
          <div className="flex-1 py-5 px-4">
            <p className="text-2xl font-extrabold text-blue-600">{reviewingCount}</p>
            <p className="text-xs text-slate-500 mt-1">Reviewing</p>
          </div>
          <div className="flex-1 py-5 px-4">
            <p className="text-2xl font-extrabold text-emerald-600">{shortlistedCount}</p>
            <p className="text-xs text-slate-500 mt-1">Shortlisted</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
          <h2 className="text-sm font-bold text-slate-900">My Applications</h2>

          <div className="flex items-center gap-2">
            <label htmlFor="status-filter" className="text-xs font-semibold text-slate-500">
              Status:
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-full px-4 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
            >
              <option value="all">All ({totalCount})</option>
              <option value="pending">Pending ({pendingCount})</option>
              <option value="reviewing">Reviewing ({reviewingCount})</option>
              <option value="shortlisted">Shortlisted ({shortlistedCount})</option>
              <option value="rejected">
                Rejected ({applications.filter((a) => a.status === 'rejected').length})
              </option>
            </select>
          </div>
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="divide-y divide-slate-200">
            {[1, 2, 3].map((n) => (
              <div key={n} className="p-6 animate-pulse flex justify-between items-center">
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/4" />
                </div>
                <div className="h-7 bg-slate-200 rounded-full w-24" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-red-600 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-6 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Briefcase className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {statusFilter === 'all' ? 'No applications yet' : `No ${statusFilter} applications`}
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              {statusFilter === 'all'
                ? 'Start applying to open roles to track your progress here.'
                : 'Try selecting a different status filter.'}
            </p>
            {statusFilter === 'all' && (
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600"
              >
                Explore Open Jobs
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredApplications.map((app) => {
              const job = app.jobId;
              const statusInfo = STATUS_STYLES[app.status] || STATUS_STYLES.pending;
              const StatusIcon = statusInfo.icon;

              return (
                <div
                  key={app._id}
                  className="p-6 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {job?._id ? (
                        <Link
                          to={`/jobs/${job._id}`}
                          className="text-base font-bold text-slate-900 hover:text-blue-600 transition-colors"
                        >
                          {job.title}
                        </Link>
                      ) : (
                        <span className="text-base font-bold text-slate-500">
                          Job Unavailable
                        </span>
                      )}

                      {job?.jobType && (
                        <span className="capitalize text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                          {job.jobType}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {job?.companyName || 'Company'}
                      </span>
                      {job?.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {job.location}
                        </span>
                      )}
                      <span>Applied {new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-500" />
                        <span>Resume</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    )}

                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold ${statusInfo.badge}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{statusInfo.label}</span>
                    </span>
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
