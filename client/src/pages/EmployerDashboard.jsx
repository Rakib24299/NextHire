import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { JOB_CATEGORIES } from '../components/CategorySection';
import {
  Plus,
  Users,
  Trash2,
  MapPin,
  ExternalLink,
  X,
  FileText,
  Briefcase,
  Building2,
  Lock,
  Unlock,
  Pencil,
  Upload,
  ChevronDown,
} from 'lucide-react';

const INITIAL_JOB_FORM = {
  title: '',
  position: '',
  vacancies: '1',
  companyName: '',
  companyLogo: '',
  location: '',
  jobType: 'full-time',
  category: 'IT & Software',
  workplaceType: 'onsite',
  experienceLevels: ['fresher'],
  salaryMin: '',
  salaryMax: '',
  currency: 'BDT',
  isNegotiable: false,
  skillsRequired: '',
  deadline: '',
  description: '',
};

const EXPERIENCE_LEVEL_OPTIONS = [
  { value: 'fresher', label: 'Fresher' },
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid-Level' },
];

const APPLICATION_STATUSES = ['pending', 'reviewing', 'shortlisted', 'rejected'];

export default function EmployerDashboard() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  // Post / Edit Job Modal state
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_JOB_FORM);
  const [posting, setPosting] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  // Experience Level multi-select dropdown
  const [experienceDropdownOpen, setExperienceDropdownOpen] = useState(false);
  const experienceDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (experienceDropdownRef.current && !experienceDropdownRef.current.contains(e.target)) {
        setExperienceDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Applicants Modal state
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadMyJobs = async () => {
      try {
        const res = await api.get('/jobs/my/posted-jobs');
        if (!cancelled && res.data.success) {
          setJobs(res.data.data || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load your posted jobs.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadMyJobs();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadTick((prev) => prev + 1);
  };

  const openPostModal = () => {
    setEditingJobId(null);
    setFormData({
      ...INITIAL_JOB_FORM,
      companyName: user?.company?.name || '',
      companyLogo: user?.company?.logo || '',
    });
    setIsPostModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job._id);
    setFormData({
      title: job.title || '',
      position: job.position || job.title || '',
      vacancies: job.vacancies ? String(job.vacancies) : '1',
      companyName: job.companyName || '',
      companyLogo: job.companyLogo || '',
      location: job.location || '',
      jobType: job.jobType || 'full-time',
      category: job.category || 'IT & Software',
      workplaceType: job.workplaceType || 'onsite',
      experienceLevels:
        Array.isArray(job.experienceLevels) && job.experienceLevels.length
          ? job.experienceLevels
          : [job.experienceLevel || 'fresher'],
      salaryMin: job.salary?.min ? String(job.salary.min) : '',
      salaryMax: job.salary?.max ? String(job.salary.max) : '',
      currency: job.salary?.currency || 'BDT',
      isNegotiable: Boolean(job.salary?.isNegotiable),
      skillsRequired: Array.isArray(job.skillsRequired) ? job.skillsRequired.join(', ') : '',
      deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
      description: job.description || '',
    });
    setIsPostModalOpen(true);
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    try {
      setUploadingLogo(true);
      const res = await api.post('/upload', form);
      if (res.data.success && res.data.url) {
        setFormData((prev) => ({ ...prev, companyLogo: res.data.url }));
        toast.success('Logo uploaded!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Logo upload failed.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    try {
      setPosting(true);
      const payload = {
        title: formData.title.trim(),
        position: formData.position.trim(),
        vacancies: Math.max(1, Number(formData.vacancies) || 1),
        companyName: formData.companyName.trim(),
        companyLogo: formData.companyLogo.trim(),
        location: formData.location.trim(),
        jobType: formData.jobType,
        category: formData.category || 'IT & Software',
        workplaceType: formData.workplaceType,
        experienceLevels: formData.experienceLevels,
        description: formData.description.trim(),
        skillsRequired: formData.skillsRequired
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        salary: {
          min: formData.salaryMin ? Number(formData.salaryMin) : 0,
          max: formData.salaryMax ? Number(formData.salaryMax) : 0,
          currency: formData.currency || 'BDT',
          isNegotiable: formData.isNegotiable,
        },
        deadline: formData.deadline || null,
      };

      if (editingJobId) {
        const res = await api.put(`/jobs/${editingJobId}`, payload);
        if (res.data.success) {
          toast.success(res.data.message || 'Job updated successfully!');
          setJobs((prev) =>
            prev.map((j) => (j._id === editingJobId ? res.data.data : j))
          );
          setIsPostModalOpen(false);
          setEditingJobId(null);
          setFormData(INITIAL_JOB_FORM);
        }
      } else {
        const res = await api.post('/jobs', payload);
        if (res.data.success) {
          toast.success(res.data.message || 'Job posted successfully!');
          setJobs((prev) => [res.data.data, ...prev]);
          setIsPostModalOpen(false);
          setFormData(INITIAL_JOB_FORM);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job.');
    } finally {
      setPosting(false);
    }
  };

  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      const res = await api.put(`/jobs/${job._id}`, { status: nextStatus });
      if (res.data.success) {
        toast.success(`Job marked as ${nextStatus}.`);
        setJobs((prev) =>
          prev.map((j) => (j._id === job._id ? { ...j, status: nextStatus } : j))
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update job status.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job post?')) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        toast.success(res.data.message || 'Job deleted.');
        if (res.data.archived) {
          setJobs((prev) =>
            prev.map((j) => (j._id === jobId ? { ...j, status: 'closed' } : j))
          );
        } else {
          setJobs((prev) => prev.filter((j) => j._id !== jobId));
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setLoadingApplicants(true);
    setApplicants([]);
    try {
      const res = await api.get(`/applications/job/${job._id}`);
      if (res.data.success) {
        setApplicants(res.data.data || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load applicants.');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const res = await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
      });
      if (res.data.success) {
        toast.success(res.data.message || `Status updated to ${newStatus}`);
        setApplicants((prev) =>
          prev.map((app) =>
            app._id === applicationId ? { ...app, status: newStatus } : app
          )
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const totalJobs = jobs.length;
  const activeJobs = jobs.filter((j) => j.status === 'active').length;
  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicationCount || 0), 0);
  const closedJobs = totalJobs - activeJobs;

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-7xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
              {user?.company?.logo ? (
                <img
                  src={user.company.logo}
                  alt={user?.company?.name || 'Company logo'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Employer Dashboard
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Welcome, {user?.name || 'Recruiter'}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {user?.company?.name || 'Set up your company profile'}
                {user?.company?.industry ? ` · ${user.company.industry}` : ''}
                {user?.company?.location ? ` · ${user.company.location}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={openPostModal}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post a Job</span>
            </button>
          </div>
        </div>

        {/* Stats Row (Flush, No Gap) */}
        <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-gradient-to-b from-white to-slate-50/60">
          <div className="flex-1 py-3.5 px-4 flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl font-extrabold tabular-nums text-slate-900 leading-none">{totalJobs}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mt-1">Posted Jobs</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{closedJobs} closed</p>
            </div>
          </div>
          <div className="flex-1 py-3.5 px-4 flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl font-extrabold tabular-nums text-emerald-600 leading-none">{activeJobs}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mt-1">Active Openings</p>
              <p className="text-[10px] text-slate-400 mt-0.5">accepting applications</p>
            </div>
          </div>
          <div className="flex-1 py-3.5 px-4 flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl font-extrabold tabular-nums text-blue-600 leading-none">{totalApplicants}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mt-1">Total Applicants</p>
              <p className="text-[10px] text-slate-400 mt-0.5">across all listings</p>
            </div>
          </div>
        </div>

        {/* Posted Jobs Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60">
          <h2 className="text-sm font-bold text-slate-900">Your Job Listings</h2>
        </div>

        {/* Jobs List */}
        {loading ? (
          <div className="divide-y divide-slate-200">
            {[1, 2, 3].map((n) => (
              <div key={n} className="p-6 animate-pulse flex justify-between items-center">
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/4" />
                </div>
                <div className="h-8 bg-slate-200 rounded-full w-32" />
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
              <Briefcase className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">No jobs posted yet</h3>
            <p className="text-xs text-slate-500 mb-5">
              Post your first job opening to start receiving applications.
            </p>
            <button
              onClick={openPostModal}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Post a Job
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="p-6 hover:bg-slate-50/80 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/jobs/${job._id}`}
                      className="text-base font-bold text-slate-900 hover:text-slate-600 transition-colors"
                    >
                      {job.title}
                    </Link>

                    <span
                      className={`capitalize text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        job.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {job.status}
                    </span>

                    <span className="capitalize text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                      {job.jobType}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{job.companyName}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {job.location}
                    </span>
                    <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                    <span>
                      {job.vacancies || 1} {(job.vacancies || 1) === 1 ? 'opening' : 'openings'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleViewApplicants(job)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Applicants ({job.applicationCount || 0})</span>
                  </button>

                  <button
                    onClick={() => openEditModal(job)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    title="Edit job"
                  >
                    <Pencil className="w-3.5 h-3.5 text-slate-500" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleToggleJobStatus(job)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    title={job.status === 'active' ? 'Close job' : 'Reopen job'}
                  >
                    {job.status === 'active' ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                        <span>Close</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Reopen</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDeleteJob(job._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-600 transition-colors cursor-pointer"
                    title="Delete job"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post a Job Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsPostModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-xl font-extrabold text-slate-900 mb-1">
              {editingJobId ? 'Edit Job Listing' : 'Post a New Job'}
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              {editingJobId
                ? 'Update the role details below.'
                : 'Fill in the role details to publish on NextHire.'}
            </p>

            <form onSubmit={handleSaveJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Junior React Developer"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. NextHire Labs"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Position
                  </label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g. Frontend Developer"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Vacancy
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={formData.vacancies}
                    onChange={(e) => setFormData({ ...formData, vacancies: e.target.value })}
                    placeholder="e.g. 2"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Number of seats / people to hire</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Company Logo URL (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.companyLogo}
                    onChange={(e) => setFormData({ ...formData, companyLogo: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                  <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingLogo ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingLogo}
                      onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Dhaka, Bangladesh"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Job Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.jobType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        jobType: e.target.value,
                        experienceLevels:
                          e.target.value === 'internship'
                            ? []
                            : formData.experienceLevels.length
                              ? formData.experienceLevels
                              : ['fresher'],
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 cursor-pointer"
                  >
                    <option value="full-time">Full-Time</option>
                    <option value="part-time">Part-Time</option>
                    <option value="internship">Internship</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 cursor-pointer"
                >
                  {JOB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Workplace
                  </label>
                  <select
                    value={formData.workplaceType}
                    onChange={(e) => setFormData({ ...formData, workplaceType: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 cursor-pointer"
                  >
                    <option value="onsite">Onsite</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Experience Level
                  </label>
                  <div className="relative" ref={experienceDropdownRef}>
                    <button
                      type="button"
                      disabled={formData.jobType === 'internship'}
                      onClick={() => setExperienceDropdownOpen((open) => !open)}
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 cursor-pointer flex items-center justify-between gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="truncate text-left">
                        {EXPERIENCE_LEVEL_OPTIONS.filter((item) =>
                          formData.experienceLevels.includes(item.value)
                        )
                          .map((item) => item.label)
                          .join(', ') ||
                          (formData.jobType === 'internship'
                            ? 'Not applicable for internships'
                            : 'Select experience levels')}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${experienceDropdownOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {experienceDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-lg z-20 p-1.5 space-y-0.5">
                        {EXPERIENCE_LEVEL_OPTIONS.map((item) => {
                          const isChecked = formData.experienceLevels.includes(item.value);
                          return (
                            <label
                              key={item.value}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 cursor-pointer text-sm text-slate-700"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  const current = formData.experienceLevels;
                                  const canClearAll = formData.jobType === 'internship';
                                  const next = isChecked
                                    ? canClearAll || current.length > 1
                                      ? current.filter((level) => level !== item.value)
                                      : current
                                    : [...current, item.value];
                                  setFormData({ ...formData, experienceLevels: next });
                                }}
                                className="w-4 h-4 accent-slate-900 cursor-pointer"
                              />
                              <span>{item.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    {formData.jobType === 'internship'
                      ? 'Not applicable for internships'
                      : 'Select one or more — e.g. all three if anyone can apply'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Min Salary (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={formData.isNegotiable}
                    value={formData.salaryMin}
                    onChange={(e) => setFormData({ ...formData, salaryMin: e.target.value })}
                    placeholder="20000"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Max Salary (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={formData.isNegotiable}
                    value={formData.salaryMax}
                    onChange={(e) => setFormData({ ...formData, salaryMax: e.target.value })}
                    placeholder="35000"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Currency (Optional)
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 cursor-pointer"
                  >
                    <option value="">Select currency</option>
                    <option value="BDT">BDT</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isNegotiable}
                  onChange={(e) => setFormData({ ...formData, isNegotiable: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <span>Salary is Negotiable</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Skills (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.skillsRequired}
                    onChange={(e) => setFormData({ ...formData, skillsRequired: e.target.value })}
                    placeholder="React, Node.js, MongoDB"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Deadline (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Job Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe responsibilities, requirements, and perks..."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={posting}
                  className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {posting
                    ? editingJobId
                      ? 'Saving...'
                      : 'Publishing...'
                    : editingJobId
                      ? 'Save Changes'
                      : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicants Review Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[85vh] flex flex-col">
            <button
              onClick={() => setSelectedJob(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              aria-label="Close applicants modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-xl font-extrabold text-slate-900 mb-1 pr-8">
              Applicants for {selectedJob.title}
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Review candidate resumes and update hiring status.
            </p>

            <div className="overflow-y-auto divide-y divide-slate-200 border border-slate-200 flex-1">
              {loadingApplicants ? (
                <div className="p-8 text-center text-xs text-slate-500 animate-pulse">
                  Loading applicants...
                </div>
              ) : applicants.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">
                  No applications received for this job yet.
                </div>
              ) : (
                applicants.map((app) => (
                  <div key={app._id} className="p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {app.seekerId?.name || 'Candidate'}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {app.seekerId?.email} • Applied{' '}
                          {new Date(app.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`${api.defaults.baseURL}/applications/${app._id}/resume`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Resume</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>

                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          className="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 capitalize focus:outline-none focus:border-slate-400 cursor-pointer"
                        >
                          {APPLICATION_STATUSES.map((status) => (
                            <option key={status} value={status} className="capitalize">
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {app.coverNote && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-3 border border-slate-100">
                        {app.coverNote}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
