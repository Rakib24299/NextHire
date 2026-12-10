import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Building2,
  Award,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  ExternalLink,
  X,
  Send,
  FileText,
  Bookmark,
  Upload,
} from 'lucide-react';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);

  // Apply modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadJobData = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (!cancelled && res.data.success) {
          setJob(res.data.data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load job details.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadJobData();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Check if logged-in seeker has already applied or saved this job
  useEffect(() => {
    let cancelled = false;

    const checkSeekerStatus = async () => {
      if (!user || user.role !== 'seeker') return;
      try {
        const [appsRes, savedRes] = await Promise.all([
          api.get('/applications/my-applications'),
          api.get('/jobs/saved/all'),
        ]);
        if (!cancelled && appsRes.data.success) {
          const match = (appsRes.data.data || []).find(
            (app) => app.jobId?._id === id || app.jobId === id
          );
          if (match) {
            setHasApplied(true);
            setApplicationStatus(match.status || 'pending');
          }
        }
        if (!cancelled && savedRes.data.success) {
          const savedMatch = (savedRes.data.data || []).some((j) => j._id === id);
          setIsSaved(savedMatch);
        }
      } catch {
        // Ignore silent status check error
      }
    };

    checkSeekerStatus();
    return () => {
      cancelled = true;
    };
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!user || user.role !== 'seeker' || savingBookmark) return;
    try {
      setSavingBookmark(true);
      const res = await api.post(`/jobs/save/${id}`);
      if (res.data.success) {
        setIsSaved(Boolean(res.data.saved));
        toast.success(res.data.message || (res.data.saved ? 'Job saved.' : 'Job unsaved.'));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update saved job.');
    } finally {
      setSavingBookmark(false);
    }
  };

  const formatSalary = () => {
    if (!job) return '';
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

  const handleOpenApplyModal = () => {
    if (!user) {
      toast.error('Please login as a job seeker to apply.');
      navigate('/login');
      return;
    }
    if (user.role !== 'seeker') {
      toast.error('Only job seekers can apply to jobs.');
      return;
    }
    if (!resumeUrl && user?.profile?.resumeUrl) {
      setResumeUrl(user.profile.resumeUrl);
    }
    setIsModalOpen(true);
  };

  const handleResumeUpload = async (file) => {
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    try {
      setUploadingResume(true);
      const res = await api.post('/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success && res.data.url) {
        setResumeUrl(res.data.url);
        toast.success('Resume PDF uploaded!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!resumeUrl.trim()) {
      toast.error('Please provide a valid resume URL or PDF link.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post(`/applications/apply/${id}`, {
        resumeUrl: resumeUrl.trim(),
        coverNote: coverNote.trim(),
      });

      if (res.data.success) {
        toast.success(res.data.message || 'Application submitted successfully!');
        setHasApplied(true);
        setApplicationStatus('pending');
        setJob((prev) =>
          prev ? { ...prev, applicationCount: (prev.applicationCount || 0) + 1 } : prev
        );
        setIsModalOpen(false);
        setResumeUrl('');
        setCoverNote('');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit application.';
      toast.error(message);
      if (message.toLowerCase().includes('already submitted')) {
        setHasApplied(true);
        setIsModalOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#FAFAFA] min-h-screen">
        <div className="max-w-7xl mx-auto border-x border-slate-200 bg-white p-8 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-28 mb-6" />
          <div className="h-8 bg-slate-200 rounded w-1/2 mb-4" />
          <div className="h-4 bg-slate-100 rounded w-1/3 mb-8" />
          <div className="h-48 bg-slate-100 rounded w-full" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="bg-[#FAFAFA] min-h-[70vh] flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 p-10 text-center max-w-md w-full">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Job Not Found</h2>
          <p className="text-sm text-slate-500 mb-6">
            {error || 'This job opening may have been removed or does not exist.'}
          </p>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  const companyInitial = job.companyName ? job.companyName.charAt(0).toUpperCase() : 'C';
  const companyInfo = job.employerId?.company;
  const isClosed = job.status === 'closed';

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Jobs</span>
          </Link>

          <span className="text-xs font-semibold text-slate-400">
            Posted {new Date(job.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Main Container (Flush, No Gap) */}
      <div className="max-w-7xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Job Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-800 text-2xl shrink-0">
              {job.companyLogo ? (
                <img
                  src={job.companyLogo}
                  alt={job.companyName}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                companyInitial
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                {job.employerId?._id ? (
                  <Link
                    to={`/companies/${job.employerId._id}`}
                    className="text-sm font-semibold text-slate-700 hover:text-slate-600 transition-colors"
                  >
                    {job.companyName}
                  </Link>
                ) : (
                  <span className="text-sm font-semibold text-slate-700">{job.companyName}</span>
                )}
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5" />
                  {job.location}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                {job.title}
              </h1>

              <div className="flex flex-wrap gap-2">
                <span className="capitalize text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                  {job.jobType}
                </span>
                <span className="capitalize text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {job.workplaceType || 'onsite'}
                </span>
                <span className="capitalize text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  {(job.experienceLevels?.length ? job.experienceLevels : [job.experienceLevel || 'fresher']).join(', ')}
                </span>
              </div>
            </div>
          </div>

          {/* Apply & Save CTA Area */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {user?.role === 'seeker' && (
                <button
                  type="button"
                  onClick={handleToggleSave}
                  disabled={savingBookmark}
                  className={`inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-full border text-sm font-semibold transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              )}

              {hasApplied ? (
                <div className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-bold capitalize">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Applied ({applicationStatus})</span>
                </div>
              ) : isClosed ? (
                <div className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-slate-100 text-slate-500 border border-slate-200 text-sm font-bold">
                  <Clock className="w-4 h-4" />
                  <span>Applications Closed</span>
                </div>
              ) : user?.role === 'employer' ? (
                <Link
                  to="/employer/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors"
                >
                  Employer View
                </Link>
              ) : (
                <button
                  onClick={handleOpenApplyModal}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{user ? 'Apply Now' : 'Login to Apply'}</span>
                </button>
              )}
            </div>

            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{job.applicationCount || 0} applicants so far</span>
            </p>
          </div>
        </div>

        {/* Body: Left Description + Right Overview Sidebar */}
        <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left Main Column */}
          <div className="flex-1 p-6 sm:p-8 space-y-8">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 mb-3">Job Description</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.skillsRequired && job.skillsRequired.length > 0 && (
              <div className="pt-6 border-t border-slate-200">
                <h2 className="text-lg font-bold text-slate-900 mb-3">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skillsRequired.map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-slate-50 text-slate-700 border border-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="lg:w-80 shrink-0 divide-y divide-slate-200 bg-slate-50/50">
            {/* Job Overview */}
            <div className="p-6 sm:p-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-5">
                Job Overview
              </h3>

              <div className="space-y-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 font-medium">Salary</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{formatSalary()}</p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-slate-400 font-medium">Position</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{job.position || job.title}</p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-slate-400 font-medium">Vacancy</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {job.vacancies || 1} {(job.vacancies || 1) === 1 ? 'opening' : 'openings'}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 font-medium">Job Type</p>
                    <p className="text-sm font-semibold text-slate-800 capitalize">{job.jobType}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 font-medium">Workplace</p>
                    <p className="text-sm font-semibold text-slate-800 capitalize">
                      {job.workplaceType || 'onsite'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Award className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 font-medium">Experience Level</p>
                    <p className="text-sm font-semibold text-slate-800 capitalize">
                      {(job.experienceLevels?.length ? job.experienceLevels : [job.experienceLevel || 'fresher']).join(', ')}
                    </p>
                  </div>
                </div>

                {job.deadline && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400 font-medium">Application Deadline</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {new Date(job.deadline).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Company Overview */}
            <div className="p-6 sm:p-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
                Company
              </h3>
              <p className="text-base font-bold text-slate-900 mb-1">
                {companyInfo?.name || job.companyName}
              </p>
              {companyInfo?.location && (
                <p className="text-xs text-slate-500 mb-3">{companyInfo.location}</p>
              )}
              {companyInfo?.description && (
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {companyInfo.description}
                </p>
              )}
              {companyInfo?.website && (
                <a
                  href={companyInfo.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-slate-800"
                >
                  <span>Visit Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Apply Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-xl font-extrabold text-slate-900 mb-1">
              Apply for {job.title}
            </h2>
            <p className="text-xs text-slate-500 mb-6">{job.companyName}</p>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div className="min-w-0">
                <label
                  htmlFor="resumeUrl"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
                >
                  Resume / CV Link (PDF URL) *
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 min-w-0 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-slate-400">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      id="resumeUrl"
                      type="url"
                      required
                      value={resumeUrl}
                      onChange={(e) => setResumeUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/d/..."
                      className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingResume ? '...' : 'PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      disabled={uploadingResume}
                      onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="coverNote"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
                >
                  Cover Note (Optional)
                </label>
                <textarea
                  id="coverNote"
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Briefly explain why you are a good fit for this role..."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
