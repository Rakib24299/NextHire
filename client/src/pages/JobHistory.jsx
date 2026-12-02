import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { History, MapPin, ArrowRight, Clock } from 'lucide-react';

export default function JobHistory() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadHistory = async () => {
      try {
        const res = await api.get('/jobs/history/expired');
        if (!cancelled && res.data.success) {
          const currentTime = Date.now();
          const withDaysLeft = (res.data.data || []).map((job) => {
            const expiresFromHistoryAt = new Date(job.deadline).getTime() + 10 * 24 * 60 * 60 * 1000;
            const days = Math.ceil((expiresFromHistoryAt - currentTime) / (24 * 60 * 60 * 1000));
            return { ...job, daysLeft: Math.max(0, Math.min(10, days)) };
          });
          setJobs(withDaysLeft);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load expired jobs history.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadTick((prev) => prev + 1);
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-7xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            10-Day Archive
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Expired Jobs History ({jobs.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1.5">
            Jobs whose deadline expired within the last 10 days are shown here.
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="divide-y divide-slate-200">
            {[1, 2, 3].map((n) => (
              <div key={n} className="p-6 h-24 animate-pulse space-y-3">
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-red-600 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-6 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-700 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <History className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">No expired jobs in history</h3>
            <p className="text-xs text-slate-500">
              Jobs expired within the last 10 days will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {jobs.map((job) => {
              const daysLeft = job.daysLeft ?? 0;
              const salaryText = job.salary?.isNegotiable
                ? 'Negotiable'
                : job.salary?.min || job.salary?.max
                  ? `${job.salary.min ? Number(job.salary.min).toLocaleString() : ''}${job.salary.min && job.salary.max ? ' - ' : ''}${job.salary.max ? Number(job.salary.max).toLocaleString() : ''} ${job.salary.currency || 'BDT'}`
                  : 'Competitive';

              return (
                <div
                  key={job._id}
                  className="p-6 bg-slate-50/50 hover:bg-slate-100/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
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
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                          <Clock className="w-3 h-3" />
                          Expired
                        </span>
                        {job.jobType && (
                          <span className="capitalize text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            {job.jobType}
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
                    <p>Expired {new Date(job.deadline).toLocaleDateString()}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left in history
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-800 hover:text-white text-slate-800 text-xs font-semibold transition-colors"
                    >
                      <span>View</span>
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
  );
}
