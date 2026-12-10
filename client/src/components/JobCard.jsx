import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { MapPin, ArrowUpRight, Bookmark } from 'lucide-react';

export default function JobCard({ job, isSaved: initialSaved = false, onToggleSave }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);

  if (!job) return null;

  const isCurrentlySaved = onToggleSave ? initialSaved : saved;

  const handleBookmark = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (onToggleSave) {
      await onToggleSave(job._id);
      return;
    }

    try {
      setSaving(true);
      const res = await api.post(`/jobs/save/${job._id}`);
      if (res.data.success) {
        setSaved(Boolean(res.data.saved));
        toast.success(res.data.message || (res.data.saved ? 'Job saved.' : 'Job unsaved.'));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job.');
    } finally {
      setSaving(false);
    }
  };

  // স্যালারি ফরম্যাটিং
  const formatSalary = () => {
    if (job.salary?.isNegotiable) return 'Negotiable';
    if (job.salary?.min || job.salary?.max) {
      const min = job.salary.min ? Number(job.salary.min).toLocaleString() : '';
      const max = job.salary.max ? Number(job.salary.max).toLocaleString() : '';
      const currency = job.salary.currency || 'BDT';
      if (min && max) return `${min} - ${max} ${currency}`;
      if (min) return `From ${min} ${currency}`;
      if (max) return `Up to ${max} ${currency}`;
    }
    return 'Competitive';
  };

  // কোম্পানি নামের আদ্যক্ষর (Fallback Avatar)
  const companyInitial = job.companyName ? job.companyName.charAt(0).toUpperCase() : 'C';

  return (
    <div className="group relative bg-white border-b border-slate-200 hover:bg-slate-50/80 p-6 transition-colors duration-200 flex flex-col justify-between">
      
      <div>
        {/* Top Header: Company Avatar & Meta */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-800 text-lg shadow-inner shrink-0 overflow-hidden group-hover:scale-105 transition-transform duration-200">
              {job.companyLogo ? (
                <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover" />
              ) : (
                companyInitial
              )}
            </div>
            <div className="min-w-0">
              <h4 className="font-semibold text-slate-900 text-sm truncate">
                {job.companyName}
              </h4>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">{job.location}</span>
              </p>
            </div>
          </div>

          {/* Workplace Badge & Bookmark */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="capitalize text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/60">
              {job.workplaceType || 'Onsite'}
            </span>

            {user?.role === 'seeker' && (
              <button
                type="button"
                onClick={handleBookmark}
                disabled={saving}
                aria-label={isCurrentlySaved ? 'Remove from saved jobs' : 'Save job'}
                title={isCurrentlySaved ? 'Remove from saved jobs' : 'Save job'}
                className={`p-2 rounded-full border transition-colors cursor-pointer ${
                  isCurrentlySaved
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isCurrentlySaved ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Job Title & Snippet */}
        <Link to={`/jobs/${job._id}`} className="block">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-slate-600 transition-colors line-clamp-1 mb-2">
            {job.title}
          </h3>
          {job.position && job.position !== job.title && (
            <p className="text-xs font-semibold text-slate-700 mb-1">Position: {job.position}</p>
          )}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
            {job.description}
          </p>
        </Link>

        {/* Capsule Tag Badges */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          <span className="capitalize text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/50">
            {job.jobType}
          </span>
          {job.jobType !== 'internship' && (
            <span className="capitalize text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/50">
              {(job.experienceLevels?.length ? job.experienceLevels : [job.experienceLevel || 'fresher']).join(', ')}
            </span>
          )}
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/50">
            Vacancy: {job.vacancies || 1}
          </span>
          {job.jobType !== 'internship' &&
            job.skillsRequired?.slice(0, 2).map((skill, idx) => (
              <span key={idx} className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-50 text-slate-600 border border-slate-200">
                {skill}
              </span>
            ))}
        </div>
      </div>

      {/* Bottom Footer: Salary & Action Button */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Salary</p>
          <p className="text-xs font-bold text-slate-800">{formatSalary()}</p>
        </div>

        <Link
          to={`/jobs/${job._id}`}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 group-hover:bg-slate-700 text-white text-xs font-semibold transition-all duration-200 shadow-sm"
        >
          <span>View Details</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

    </div>
  );
}
