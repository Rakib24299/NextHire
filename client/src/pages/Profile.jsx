import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Save, ExternalLink, User, Building2, Camera, Pencil, X, Plus } from 'lucide-react';

const LINK_PLATFORMS = [
  { value: 'facebook', label: 'Facebook', field: 'facebookUrl', placeholder: 'https://facebook.com/...' },
  { value: 'github', label: 'GitHub', field: 'githubUrl', placeholder: 'https://github.com/...' },
  { value: 'linkedin', label: 'LinkedIn', field: 'linkedinUrl', placeholder: 'https://linkedin.com/in/...' },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const isEmployer = user?.role === 'employer';
  const savedProfile = user?.profile || {};
  const savedCompany = user?.company || {};

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [editing, setEditing] = useState(false);
  const [linkMenuOpen, setLinkMenuOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('');

  // Seeker profile fields
  const [profile, setProfile] = useState({
    avatar: user?.profile?.avatar || '',
    phone: user?.profile?.phone || '',
    headline: user?.profile?.headline || '',
    bio: user?.profile?.bio || '',
    university: user?.profile?.university || '',
    degree: user?.profile?.degree || '',
    major: user?.profile?.major || '',
    graduationYear: user?.profile?.graduationYear || '',
    experience: user?.profile?.experience || '',
    resumeUrl: user?.profile?.resumeUrl || '',
    linkedinUrl: user?.profile?.linkedinUrl || '',
    githubUrl: user?.profile?.githubUrl || '',
      facebookUrl: user?.profile?.facebookUrl || '',
    portfolioUrl: user?.profile?.portfolioUrl || '',
    skills: Array.isArray(user?.profile?.skills) ? user.profile.skills.join(', ') : '',
  });

  // Employer company fields
  const [company, setCompany] = useState({
    name: user?.company?.name || '',
    logo: user?.company?.logo || '',
    industry: user?.company?.industry || '',
    size: user?.company?.size || '',
    location: user?.company?.location || '',
    address: user?.company?.address || '',
    website: user?.company?.website || '',
    linkedinUrl: user?.company?.linkedinUrl || '',
    twitterUrl: user?.company?.twitterUrl || '',
    description: user?.company?.description || '',
  });

  const handleFileUpload = async (file, target) => {
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    try {
      setUploadingField(target);
      const res = await api.post('/upload', form);
      if (res.data.success && res.data.url) {
        const uploadedUrl = res.data.url;
        if (target === 'avatar') {
          setProfile((p) => ({ ...p, avatar: uploadedUrl }));
          const saveRes = await api.put('/auth/profile', { profile: { avatar: uploadedUrl } });
          if (saveRes.data.success) updateUser(saveRes.data.user);
        } else if (target === 'resumeUrl') {
          setProfile((p) => ({ ...p, resumeUrl: uploadedUrl }));
          const saveRes = await api.put('/auth/profile', { profile: { resumeUrl: uploadedUrl } });
          if (saveRes.data.success) updateUser(saveRes.data.user);
        } else if (target === 'companyLogo') {
          setCompany((c) => ({ ...c, logo: uploadedUrl }));
          const saveRes = await api.put('/auth/profile', { company: { logo: uploadedUrl } });
          if (saveRes.data.success) updateUser(saveRes.data.user);
        }
        toast.success('Uploaded & saved!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploadingField('');
    }
  };

  const handleCancelEdit = () => {
    setName(user?.name || '');
    setProfile({
      avatar: user?.profile?.avatar || '',
      phone: user?.profile?.phone || '',
      headline: user?.profile?.headline || '',
      bio: user?.profile?.bio || '',
      university: user?.profile?.university || '',
      degree: user?.profile?.degree || '',
      major: user?.profile?.major || '',
      graduationYear: user?.profile?.graduationYear || '',
      experience: user?.profile?.experience || '',
      resumeUrl: user?.profile?.resumeUrl || '',
      linkedinUrl: user?.profile?.linkedinUrl || '',
      githubUrl: user?.profile?.githubUrl || '',
      facebookUrl: user?.profile?.facebookUrl || '',
      portfolioUrl: user?.profile?.portfolioUrl || '',
      skills: Array.isArray(user?.profile?.skills) ? user.profile.skills.join(', ') : '',
    });
    setCompany({
      name: user?.company?.name || '',
      logo: user?.company?.logo || '',
      industry: user?.company?.industry || '',
      size: user?.company?.size || '',
      location: user?.company?.location || '',
      address: user?.company?.address || '',
      website: user?.company?.website || '',
      linkedinUrl: user?.company?.linkedinUrl || '',
      twitterUrl: user?.company?.twitterUrl || '',
      description: user?.company?.description || '',
    });
    setLinkMenuOpen(false);
    setSelectedPlatform('');
    setEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = { name: name.trim() };

      if (isEmployer) {
        payload.company = {
          ...company,
          name: company.name.trim(),
        };
      } else {
        payload.profile = {
          ...profile,
          skills: profile.skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        };
      }

      const res = await api.put('/auth/profile', payload);
      if (res.data.success) {
        updateUser(res.data.user);
        setLinkMenuOpen(false);
        setSelectedPlatform('');
        setEditing(false);
        toast.success(res.data.message || 'Profile updated successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-4xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-200 text-white flex items-center justify-center overflow-hidden">
                {(isEmployer ? company.logo : profile.avatar) ? (
                  <img
                    src={isEmployer ? company.logo : profile.avatar}
                    alt={user?.name || 'Profile'}
                    className="w-full h-full object-cover"
                  />
                ) : isEmployer ? (
                  <Building2 className="w-6 h-6" />
                ) : (
                  <User className="w-6 h-6" />
                )}
              </div>
              <label
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center border-2 border-white shadow cursor-pointer hover:bg-slate-700 transition-colors"
                title={isEmployer ? 'Update logo' : 'Update photo'}
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingField === (isEmployer ? 'companyLogo' : 'avatar')}
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], isEmployer ? 'companyLogo' : 'avatar')
                  }
                />
              </label>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {isEmployer ? 'Company & Account Settings' : 'Candidate Profile'}
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {user?.name}
              </h1>
            </div>
          </div>

          {isEmployer && (
            <div className="flex flex-wrap items-center gap-2">
              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              )}

              {user?._id && (
                <Link
                  to={`/companies/${user._id}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                >
                  <span>Public Company Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          )}

          {user?.role === 'seeker' && (
            <div className="flex flex-wrap items-center gap-2">
              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              )}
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
              <Link
                to="/history"
                className="px-3.5 py-2 rounded-full border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-all bg-white"
              >
                History
              </Link>
            </div>
          )}
        </div>

        {/* Form (employer inline; seeker edit opens as modal popover) */}
        <div
          className={
            editing
              ? 'fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto'
              : ''
          }
          onClick={(e) => {
            if (editing && e.target === e.currentTarget) handleCancelEdit();
          }}
        >
        {editing ? (
        <form
          onSubmit={handleSubmit}
          className={
            editing
              ? 'bg-white border border-slate-200 rounded-3xl shadow-2xl relative max-w-2xl w-full max-h-[90vh] overflow-y-auto divide-y divide-slate-200 my-8'
              : 'divide-y divide-slate-200'
          }
        >
          {editing && (
            <div className="p-6 sm:p-8 pb-0 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">Edit Profile</h2>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {/* Basic Account Info */}
          <div className="p-6 sm:p-8 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Account Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-4 py-2.5 border border-slate-200 bg-slate-100 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {isEmployer ? (
            /* Employer Company Profile Fields */
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Company Profile
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={company.name}
                    onChange={(e) => setCompany({ ...company, name: e.target.value })}
                    placeholder="e.g. NextHire Tech"
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={company.industry}
                    onChange={(e) => setCompany({ ...company, industry: e.target.value })}
                    placeholder="e.g. Software & SaaS"
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Company Size
                  </label>
                  <input
                    type="text"
                    value={company.size}
                    onChange={(e) => setCompany({ ...company, size: e.target.value })}
                    placeholder="e.g. 11-50 employees"
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={company.location}
                    onChange={(e) => setCompany({ ...company, location: e.target.value })}
                    placeholder="e.g. Dhaka, Bangladesh"
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Office Address
                  </label>
                  <input
                    type="text"
                    value={company.address}
                    onChange={(e) => setCompany({ ...company, address: e.target.value })}
                    placeholder="e.g. House 12, Road 5, Banani, Dhaka"
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Website
                  </label>
                  <input
                    type="url"
                    value={company.website}
                    onChange={(e) => setCompany({ ...company, website: e.target.value })}
                    placeholder="https://company.com"
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={company.linkedinUrl}
                    onChange={(e) => setCompany({ ...company, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/company/..."
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Twitter / X URL
                  </label>
                  <input
                    type="url"
                    value={company.twitterUrl}
                    onChange={(e) => setCompany({ ...company, twitterUrl: e.target.value })}
                    placeholder="https://x.com/..."
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Company Description
                </label>
                <textarea
                  rows={4}
                  value={company.description}
                  onChange={(e) => setCompany({ ...company, description: e.target.value })}
                  placeholder="Tell candidates about your mission, tech stack, and culture..."
                  className="w-full px-4 py-3 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400 resize-none"
                />
              </div>
            </div>
          ) : (
            /* Seeker Profile Fields */
            <>
              <div className="p-6 sm:p-8 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Personal & Professional Info
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Professional Headline
                    </label>
                    <input
                      type="text"
                      value={profile.headline}
                      onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                      placeholder="e.g. MERN Stack Developer | CS Graduate"
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="+880 1XXX-XXXXXX"
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>

                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Short Bio
                  </label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    placeholder="Briefly introduce your skills and career goals..."
                    className="w-full px-4 py-3 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400 resize-none"
                  />
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Education & Skills
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      University / Institution
                    </label>
                    <input
                      type="text"
                      value={profile.university}
                      onChange={(e) => setProfile({ ...profile, university: e.target.value })}
                      placeholder="e.g. Dhaka University"
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Degree
                    </label>
                    <input
                      type="text"
                      value={profile.degree}
                      onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                      placeholder="e.g. B.Sc in CSE"
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Department / Major
                    </label>
                    <input
                      type="text"
                      value={profile.major}
                      onChange={(e) => setProfile({ ...profile, major: e.target.value })}
                      placeholder="e.g. Computer Science"
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Graduation Year
                    </label>
                    <input
                      type="text"
                      value={profile.graduationYear}
                      onChange={(e) =>
                        setProfile({ ...profile, graduationYear: e.target.value })
                      }
                      placeholder="e.g. 2026"
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Technical Skills (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={profile.skills}
                    onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                    placeholder="React, Node.js, MongoDB, Tailwind CSS"
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Work Experience Summary
                  </label>
                  <textarea
                    rows={3}
                    value={profile.experience}
                    onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                    placeholder="Internships, freelance projects, or part-time roles..."
                    className="w-full px-4 py-3 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400 resize-none"
                  />
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                    Links
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setLinkMenuOpen((open) => !open);
                      setSelectedPlatform('');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Link</span>
                  </button>
                </div>

                {linkMenuOpen && (
                  <div className="flex flex-wrap gap-2">
                    {LINK_PLATFORMS.map((platform) => {
                      const alreadyAdded = Boolean(profile[platform.field]);
                      return (
                        <button
                          key={platform.value}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => setSelectedPlatform(platform.value)}
                          className={`px-4 py-2 rounded-full border text-xs font-semibold transition-colors ${
                            selectedPlatform === platform.value
                              ? 'bg-slate-900 border-slate-900 text-white cursor-pointer'
                              : alreadyAdded
                                ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer'
                          }`}
                        >
                          {platform.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedPlatform && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      {LINK_PLATFORMS.find((p) => p.value === selectedPlatform)?.label} URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={
                          profile[
                            LINK_PLATFORMS.find((p) => p.value === selectedPlatform)?.field
                          ] || ''
                        }
                        onChange={(e) => {
                          const platform = LINK_PLATFORMS.find(
                            (p) => p.value === selectedPlatform
                          );
                          if (platform) {
                            setProfile({ ...profile, [platform.field]: e.target.value });
                          }
                        }}
                        placeholder={
                          LINK_PLATFORMS.find((p) => p.value === selectedPlatform)?.placeholder
                        }
                        className="flex-1 min-w-0 px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                      />
                      <button
                        type="button"
                        onClick={() => setSelectedPlatform('')}
                        className="inline-flex items-center px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}

                {LINK_PLATFORMS.filter((platform) => profile[platform.field]).map((platform) => (
                  <div
                    key={platform.value}
                    className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5"
                  >
                    <span className="text-sm text-slate-700 truncate">
                      <span className="font-semibold">{platform.label}:</span>{' '}
                      {profile[platform.field]}
                    </span>
                    <button
                      type="button"
                      onClick={() => setProfile({ ...profile, [platform.field]: '' })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}

                {!LINK_PLATFORMS.some((platform) => profile[platform.field]) && !selectedPlatform && (
                  <p className="text-xs text-slate-400 italic">No links added yet.</p>
                )}
              </div>
            </>
          )}

          {/* Save Footer */}
          <div className="p-6 sm:p-8 flex justify-end gap-3 bg-slate-50">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center px-5 py-3 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
        ) : isEmployer ? (
          <div className="divide-y divide-slate-200">
            {/* Company Overview */}
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Company Overview
              </h2>

              <p className={`text-lg font-bold ${savedCompany.name ? 'text-slate-900' : 'text-slate-400 italic font-medium'}`}>
                {savedCompany.name || 'No company name added yet.'}
              </p>

              <p className={`text-sm leading-relaxed whitespace-pre-line ${savedCompany.description ? 'text-slate-600' : 'text-slate-400 italic'}`}>
                {savedCompany.description || 'No company description added yet.'}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {savedCompany.industry && (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {savedCompany.industry}
                  </span>
                )}
                {savedCompany.size && (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {savedCompany.size}
                  </span>
                )}
                {savedCompany.location && (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {savedCompany.location}
                  </span>
                )}
              </div>
            </div>

            {/* Company Details */}
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Company Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Industry</p>
                  <p className={`text-sm ${savedCompany.industry ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedCompany.industry || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Company Size</p>
                  <p className={`text-sm ${savedCompany.size ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedCompany.size || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Location</p>
                  <p className={`text-sm ${savedCompany.location ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedCompany.location || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Office Address</p>
                  <p className={`text-sm ${savedCompany.address ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedCompany.address || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Website</p>
                  {savedCompany.website ? (
                    <a
                      href={savedCompany.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>Company Website</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">LinkedIn</p>
                  {savedCompany.linkedinUrl ? (
                    <a
                      href={savedCompany.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>LinkedIn Page</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Twitter / X</p>
                  {savedCompany.twitterUrl ? (
                    <a
                      href={savedCompany.twitterUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>Twitter / X Profile</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Account Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Full Name</p>
                  <p className="text-sm text-slate-800 font-medium">{user?.name || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Email</p>
                  <p className="text-sm text-slate-800 font-medium">{user?.email || '—'}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {/* Overview */}
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Profile Overview
              </h2>

              {savedProfile.headline && (
                <p className="text-base font-semibold text-slate-900">{savedProfile.headline}</p>
              )}

              <p className={`text-sm leading-relaxed whitespace-pre-line ${savedProfile.bio ? 'text-slate-600' : 'text-slate-400 italic'}`}>
                {savedProfile.bio || 'No bio added yet.'}
              </p>

              {Array.isArray(savedProfile.skills) && savedProfile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {savedProfile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No skills added yet.</p>
              )}
            </div>

            {/* Education & Experience */}
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Education & Experience
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Email</p>
                  <p className="text-sm text-slate-800 font-medium">{user?.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Phone</p>
                  <p className={`text-sm ${savedProfile.phone ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedProfile.phone || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">University / Institution</p>
                  <p className={`text-sm ${savedProfile.university ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedProfile.university || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Degree</p>
                  <p className={`text-sm ${savedProfile.degree ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedProfile.degree || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Department / Major</p>
                  <p className={`text-sm ${savedProfile.major ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedProfile.major || 'Not added yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Graduation Year</p>
                  <p className={`text-sm ${savedProfile.graduationYear ? 'text-slate-800 font-medium' : 'text-slate-400 italic'}`}>
                    {savedProfile.graduationYear || 'Not added yet'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-1">Work Experience</p>
                <p className={`text-sm leading-relaxed whitespace-pre-line ${savedProfile.experience ? 'text-slate-600' : 'text-slate-400 italic'}`}>
                  {savedProfile.experience || 'Not added yet'}
                </p>
              </div>
            </div>

            {/* Links & Resume */}
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Links & Resume
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Resume</p>
                  {savedProfile.resumeUrl ? (
                    <a
                      href={savedProfile.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>View Resume</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Facebook</p>
                  {savedProfile.facebookUrl ? (
                    <a
                      href={savedProfile.facebookUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>Facebook Profile</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">LinkedIn</p>
                  {savedProfile.linkedinUrl ? (
                    <a
                      href={savedProfile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>LinkedIn Profile</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">GitHub</p>
                  {savedProfile.githubUrl ? (
                    <a
                      href={savedProfile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>GitHub Profile</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Portfolio</p>
                  {savedProfile.portfolioUrl ? (
                    <a
                      href={savedProfile.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>Portfolio Website</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not added yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
