import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Save, ExternalLink, User, Building2, Upload, Camera } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const isEmployer = user?.role === 'employer';

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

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

          {isEmployer && user?._id && (
            <Link
              to={`/companies/${user._id}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              <span>Public Company Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="divide-y divide-slate-200">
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

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Profile Picture URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={profile.avatar}
                        onChange={(e) => setProfile({ ...profile, avatar: e.target.value })}
                        placeholder="https://..."
                        className="flex-1 min-w-0 px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingField === 'avatar' ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingField === 'avatar'}
                          onChange={(e) => handleFileUpload(e.target.files?.[0], 'avatar')}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Default Resume PDF URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={profile.resumeUrl}
                        onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
                        placeholder="https://drive.google.com/..."
                        className="flex-1 min-w-0 px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingField === 'resumeUrl' ? '...' : 'PDF'}</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          disabled={uploadingField === 'resumeUrl'}
                          onChange={(e) => handleFileUpload(e.target.files?.[0], 'resumeUrl')}
                        />
                      </label>
                    </div>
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
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Social & Portfolio Links
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={profile.linkedinUrl}
                      onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      GitHub URL
                    </label>
                    <input
                      type="url"
                      value={profile.githubUrl}
                      onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Portfolio Website
                    </label>
                    <input
                      type="url"
                      value={profile.portfolioUrl}
                      onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-slate-400"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Save Footer */}
          <div className="p-6 sm:p-8 flex justify-end bg-slate-50">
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
      </div>
    </div>
  );
}
