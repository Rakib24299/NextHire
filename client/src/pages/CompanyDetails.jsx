import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import JobCard from '../components/JobCard';
import { ArrowLeft, MapPin, Globe, Users, Building2, ExternalLink } from 'lucide-react';

export default function CompanyDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadCompany = async () => {
      try {
        const res = await api.get(`/auth/company/${id}`);
        if (!cancelled && res.data.success) {
          setData(res.data.data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Company profile not found.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCompany();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="bg-[#FAFAFA] min-h-screen">
        <div className="max-w-7xl mx-auto border-x border-slate-200 bg-white p-8 animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-4 bg-slate-100 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#FAFAFA] min-h-[70vh] flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 p-10 text-center max-w-md w-full">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Company Not Found</h2>
          <p className="text-sm text-slate-500 mb-6">{error}</p>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  const company = data.company || {};
  const jobs = data.activeJobs || [];
  const companyName = company.name || data.contactName || 'Company';

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-7xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-slate-200">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Jobs</span>
          </Link>
        </div>

        {/* Company Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-2xl text-slate-800 shrink-0">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={companyName}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                companyName.charAt(0).toUpperCase()
              )}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
                {companyName}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                {company.industry && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    {company.industry}
                  </span>
                )}
                {company.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {company.location}
                  </span>
                )}
                {company.address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {company.address}
                  </span>
                )}
                {company.size && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {company.size}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Website</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
            {company.linkedinUrl && (
              <a
                href={company.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
            {company.twitterUrl && (
              <a
                href={company.twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
              >
                <span>Twitter / X</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
          </div>
        </div>

        {/* Description */}
        {company.description && (
          <div className="p-6 sm:p-8 border-b border-slate-200">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
              About Company
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {company.description}
            </p>
          </div>
        )}

        {/* Active Jobs */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60">
          <h2 className="text-sm font-bold text-slate-900">
            Open Positions ({jobs.length})
          </h2>
        </div>

        {jobs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No active openings from this company right now.
          </div>
        ) : (
          <div className="flex flex-col">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
