import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import JobCard from '../components/JobCard';
import { Bookmark, ArrowRight } from 'lucide-react';

export default function SavedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadSavedJobs = async () => {
      try {
        const res = await api.get('/jobs/saved/all');
        if (!cancelled && res.data.success) {
          setJobs(res.data.data || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load saved jobs.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadSavedJobs();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadTick((prev) => prev + 1);
  };

  const handleToggleSave = async (jobId) => {
    try {
      const res = await api.post(`/jobs/save/${jobId}`);
      if (res.data.success) {
        toast.success(res.data.message || 'Removed from saved jobs.');
        if (!res.data.saved) {
          setJobs((prev) => prev.filter((job) => job._id !== jobId));
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update saved job.');
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-7xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Bookmarks
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Saved Jobs ({jobs.length})
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              to="/seeker/dashboard"
              className="px-5 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
            >
              My Applications
            </Link>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
            >
              <span>Browse Jobs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="divide-y divide-slate-200">
            {[1, 2, 3].map((n) => (
              <div key={n} className="p-6 h-40 animate-pulse space-y-3">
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
              className="px-6 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Bookmark className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">No saved jobs yet</h3>
            <p className="text-xs text-slate-500 mb-5">
              Bookmark jobs while browsing so you can easily review and apply later.
            </p>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600"
            >
              Explore Open Jobs
            </Link>
          </div>
        ) : (
          <div className="flex flex-col">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                isSaved={true}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
