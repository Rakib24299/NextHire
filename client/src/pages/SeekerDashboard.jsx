import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import CategorySection from '../components/CategorySection';
import {
  Briefcase,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  ArrowRight,
  FileText,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Trash2,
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
  const [latestJobs, setLatestJobs] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [jobTypeFilter, setJobTypeFilter] = useState('all');
  const [workplaceFilter, setWorkplaceFilter] = useState('all');
  const [showApplications, setShowApplications] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadDashboardData = async () => {
      try {
        const [appsRes, jobsRes, savedRes] = await Promise.all([
          api.get('/applications/my-applications'),
          api.get('/jobs?limit=20'),
          api.get('/jobs/saved/all'),
        ]);

        if (!cancelled) {
          if (appsRes.data.success) {
            setApplications(appsRes.data.data || []);
          }
          if (jobsRes.data.success) {
            setLatestJobs(jobsRes.data.data || []);
          }
          if (savedRes.data.success) {
            const ids = new Set((savedRes.data.data || []).map((j) => j._id));
            setSavedJobIds(ids);
          }
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load your dashboard.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboardData();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleToggleSave = async (jobId) => {
    try {
      const res = await api.post(`/jobs/save/${jobId}`);
      if (res.data.success) {
        toast.success(res.data.message || (res.data.saved ? 'Job saved.' : 'Job removed.'));
        setSavedJobIds((prev) => {
          const next = new Set(prev);
          if (res.data.saved) next.add(jobId);
          else next.delete(jobId);
          return next;
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update saved job.');
    }
  };

  const handleWithdrawApplication = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      const res = await api.delete(`/applications/${applicationId}`);
      if (res.data.success) {
        toast.success(res.data.message || 'Application withdrawn.');
        setApplications((prev) => prev.filter((app) => app._id !== applicationId));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw application.');
    }
  };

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

  const filteredLatestJobs = latestJobs.filter((job) => {
    const matchType = jobTypeFilter === 'all' || job.jobType === jobTypeFilter;
    const matchWorkplace =
      workplaceFilter === 'all' || (job.workplaceType || 'onsite') === workplaceFilter;
    return matchType && matchWorkplace;
  });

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

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              to="/seeker/saved-jobs"
              className="px-5 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
            >
              Saved Jobs
            </Link>
            <Link
              to="/jobs"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
            >
              <span>Browse Jobs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* My Applications Bar (Click View button on the right to see applied jobs) */}
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-sm font-bold text-slate-900">
              My Applications ({totalCount})
            </h2>

            {showApplications && (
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
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowApplications((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>{showApplications ? 'Hide' : 'View'}</span>
            {showApplications ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Applications List (Shown when button is clicked) */}
        {showApplications && (
          <>
            {loading ? (
              <div className="divide-y divide-slate-200 border-b border-slate-200">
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
              <div className="p-10 text-center border-b border-slate-200">
                <p className="text-sm font-semibold text-red-600 mb-4">{error}</p>
                <button
                  onClick={handleRetry}
                  className="px-6 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="p-12 text-center border-b border-slate-200">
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
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-700"
                  >
                    Explore Open Jobs
                  </Link>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border-b border-slate-200">
                {filteredApplications.map((app) => {
                  const job = app.jobId;
                  const statusInfo = STATUS_STYLES[app.status] || STATUS_STYLES.pending;
                  const StatusIcon = statusInfo.icon;

                  return (
                    <div
                      key={app._id}
                      className="p-6 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-800 text-sm shrink-0 overflow-hidden">
                          {job?.companyLogo ? (
                            <img
                              src={job.companyLogo}
                              alt={job.companyName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (job?.companyName || 'C').charAt(0).toUpperCase()
                          )}
                        </div>

                        <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {job?._id ? (
                            <Link
                              to={`/jobs/${job._id}`}
                              className="text-base font-bold text-slate-900 hover:text-slate-600 transition-colors"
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
                        </div>
                      </div>
                      </div>

                      <div className="text-xs font-medium text-slate-500 md:text-center shrink-0">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {app.resumeUrl && (
                          <div className="relative group/tip">
                            <a
                              href={app.resumeUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label="Resume"
                              className="inline-flex items-center justify-center p-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors"
                            >
                              <FileText className="w-4 h-4 text-slate-600" />
                            </a>
                            <span className="pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-md z-10">
                              Resume
                            </span>
                          </div>
                        )}

                        <div className="relative group/tip">
                          <span
                            aria-label={statusInfo.label}
                            className={`inline-flex items-center justify-center p-2.5 rounded-full border ${statusInfo.badge}`}
                          >
                            <StatusIcon className="w-4 h-4" />
                          </span>
                          <span className="pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-md z-10">
                            {statusInfo.label}
                          </span>
                        </div>

                        <div className="relative group/tip">
                          <button
                            type="button"
                            onClick={() => handleWithdrawApplication(app._id)}
                            aria-label="Withdraw"
                            className="inline-flex items-center justify-center p-2.5 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <span className="pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shadow-md z-10">
                            Withdraw
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Browse by Category (For Registered Seeker) */}
        <CategorySection embedded={true} />

        {/* Latest Job Openings (Compact row size + Dropdown Filters) */}
        <div>
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
            <h2 className="text-sm font-bold text-slate-900">
              Latest Job Openings ({filteredLatestJobs.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter latest jobs by type"
                value={jobTypeFilter}
                onChange={(e) => setJobTypeFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="full-time">Full-Time</option>
                <option value="part-time">Part-Time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
              </select>

              <select
                aria-label="Filter latest jobs by workplace"
                value={workplaceFilter}
                onChange={(e) => setWorkplaceFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
              >
                <option value="all">All Workplaces</option>
                <option value="onsite">Onsite</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
              </select>

              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-slate-800 ml-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="divide-y divide-slate-200">
              {[1, 2].map((n) => (
                <div key={n} className="p-6 animate-pulse flex justify-between items-center">
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-8 bg-slate-200 rounded-full w-28" />
                </div>
              ))}
            </div>
          ) : filteredLatestJobs.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No matching job openings right now.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredLatestJobs.map((job) => {
                const isSaved = savedJobIds.has(job._id);
                const salaryText = job.salary?.isNegotiable
                  ? 'Negotiable'
                  : job.salary?.min || job.salary?.max
                    ? `${job.salary.min ? Number(job.salary.min).toLocaleString() : ''}${job.salary.min && job.salary.max ? ' - ' : ''}${job.salary.max ? Number(job.salary.max).toLocaleString() : ''} ${job.salary.currency || 'BDT'}`
                    : 'Competitive';

                return (
                  <div
                    key={job._id}
                    className="p-6 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-800 text-sm shrink-0 overflow-hidden">
                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={job.companyName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (job.companyName || 'C').charAt(0).toUpperCase()
                        )}
                      </div>

                      <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="text-base font-bold text-slate-900 hover:text-slate-600 transition-colors"
                        >
                          {job.title}
                        </Link>
                        {job.jobType && (
                          <span className="capitalize text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                            {job.jobType}
                          </span>
                        )}
                        {job.workplaceType && (
                          <span className="capitalize text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            {job.workplaceType}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">{job.companyName}</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {job.location}
                        </span>
                        <span>{salaryText}</span>
                      </div>
                    </div>
                    </div>

                    <div className="text-xs font-medium text-slate-500 md:text-center shrink-0">
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleSave(job._id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>

                      <Link
                        to={`/jobs/${job._id}`}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
                      >
                        <span>View &amp; Apply</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
