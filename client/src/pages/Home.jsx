import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import CategorySection from '../components/CategorySection';
import {
  Search,
  MapPin,
  ArrowUpRight,
  CheckCircle2,
  Bookmark,
  Bell,
  UserCheck,
  Building2,
  SlidersHorizontal,
  FileText,
  Code2,
  Globe,
  Sparkles,
  Briefcase,
} from 'lucide-react';

const QUICK_CATEGORIES = [
  { label: 'MERN Stack', query: '/jobs?search=MERN', icon: Code2 },
  { label: 'Frontend', query: '/jobs?search=Frontend', icon: Sparkles },
  { label: 'Internships', query: '/jobs?jobType=internship', icon: Briefcase },
  { label: 'Remote Roles', query: '/jobs?workplaceType=remote', icon: Globe },
];

const HERO_IMAGES = [
  '/images/step-profile.jpg',
  '/images/step-filter.jpg',
  '/images/step-apply.jpg',
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Build Your Profile',
    desc: 'Add your university, skills, GitHub, and default resume URL.',
    icon: UserCheck,
    image: '/images/step-profile.jpg',
  },
  {
    step: '02',
    title: 'Filter & Save Jobs',
    desc: 'Search by role, remote, or fresher level and bookmark favorites.',
    icon: Bookmark,
    image: '/images/step-filter.jpg',
  },
  {
    step: '03',
    title: 'Apply in Seconds',
    desc: 'Submit your resume and cover note with one click.',
    icon: FileText,
    image: '/images/step-apply.jpg',
  },
  {
    step: '04',
    title: 'Track Live Status',
    desc: 'Get notified instantly when shortlisted or reviewed.',
    icon: Bell,
    image: '/images/step-track.svg',
  },
];

const SEEKER_FACILITIES = [
  { title: 'Smart Job & Internship Filters', icon: SlidersHorizontal },
  { title: 'Real-Time Application Status', icon: CheckCircle2 },
  { title: 'Save & Bookmark Openings', icon: Bookmark },
  { title: 'Instant Status Notifications', icon: Bell },
];

const EMPLOYER_FACILITIES = [
  { title: 'Dedicated Company Profile Page', icon: Building2 },
  { title: 'Publish, Edit & Close Listings', icon: Briefcase },
  { title: 'One-Click Applicant Resume Review', icon: FileText },
  { title: 'Candidate Shortlist Workflow', icon: CheckCircle2 },
];

export default function Home() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [activeHeroImage, setActiveHeroImage] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveHeroImage((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (location.trim()) params.append('location', location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      {/* ============================================================== */}
      {/* HERO SECTION (Public Overview & Search)                        */}
      {/* ============================================================== */}
      <section className="relative max-w-7xl mx-auto border-x border-b border-slate-200 bg-gradient-to-b from-blue-50/60 via-white to-white px-4 sm:px-8 lg:px-12 py-12 sm:py-16 text-center overflow-hidden">
        {/* Rotating background images (crossfade every 3s) */}
        {HERO_IMAGES.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${idx === activeHeroImage ? 'opacity-50' : 'opacity-0'}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/40 via-white/35 to-white/80" />
        <div className="relative z-10">
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.08] mb-5">
          Where Ambition Meets{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900">
            Opportunity.
          </span>
        </h1>

        <p
          style={{ fontFamily: "'Gruppo', sans-serif" }}
          className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto mb-9 font-normal leading-relaxed"
        >
          NextHire connects emerging developers, fresh graduates, and ambitious companies with transparent, real-time hiring.
        </p>

        {/* Capsule Search Bar */}
        <form
          onSubmit={handleSearch}
          className="max-w-4xl mx-auto bg-white p-2 sm:p-2.5 rounded-3xl sm:rounded-full border border-slate-300/80 shadow-xl shadow-slate-200/60 flex flex-col sm:flex-row items-center"
        >
          <div className="flex items-center gap-3 px-4 py-2.5 w-full sm:flex-1 border-b sm:border-b-0 sm:border-r border-slate-200">
            <Search className="w-5 h-5 text-blue-600 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Job title, keywords, or skills..."
              className="w-full bg-transparent text-sm focus:outline-none text-slate-900 placeholder:text-slate-400 font-medium"
            />
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 w-full sm:flex-1">
            <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, country, or 'Remote'"
              className="w-full bg-transparent text-sm focus:outline-none text-slate-900 placeholder:text-slate-400 font-medium"
            />
          </div>

          <button
            type="submit"
            aria-label="Search Jobs"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold tracking-wide transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer mt-2 sm:mt-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
        </div>
      </section>

      {/* DARK QUICK-CATEGORY STRIP (Flush, No Gap)                      */}
   
      <section className="max-w-7xl mx-auto border-x border-b border-slate-800 bg-slate-950 text-white">
        <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
          {QUICK_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                to={cat.query}
                className="flex-1 p-5 sm:p-6 flex items-center justify-between hover:bg-slate-900 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 group-hover:border-slate-600 flex items-center justify-center text-blue-400 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold tracking-wide">{cat.label}</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </Link>
            );
          })}
        </div>
      </section>

    
      {/* HOW NEXTHIRE WORKS (4-Step Visitor Overview — Clean, No Border)*/}

      <section className="max-w-7xl mx-auto border-b border-slate-200 bg-white">
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            How NextHire Works
          </h2>
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            01 — 04
          </span>
        </div>

        <div className="flex flex-col md:flex-row">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex-1 bg-white hover:bg-slate-50/80 transition-colors flex flex-col"
              >
                <div className="aspect-video w-full bg-white overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-6 sm:p-7 flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-extrabold tracking-widest text-blue-600">
                      {item.step}
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      
      {/* PLATFORM FACILITIES (For Candidates vs For Employers — No Gap) */}
    
      <section className="max-w-7xl mx-auto border-x border-b border-slate-200 bg-white">
        <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* For Candidates */}
          <div className="flex-1 p-6 sm:p-8 bg-slate-50/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600 mb-1">
                  For Job Seekers
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Everything You Need to Get Hired
                </h2>
              </div>
              <Link
                to="/register"
                className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors shrink-0"
              >
                Join as Seeker
              </Link>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white">
              {SEEKER_FACILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="p-4 flex items-center gap-3">
                    <Icon className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-sm font-semibold text-slate-800">{item.title}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* For Employers */}
          <div className="flex-1 p-6 sm:p-8 bg-white">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 mb-1">
                  For Employers
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Streamlined Hiring Workspace
                </h2>
              </div>
              <Link
                to="/register"
                className="px-4 py-2 rounded-full border border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 text-xs font-semibold transition-colors shrink-0"
              >
                Hire Talent
              </Link>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200 bg-slate-50/50">
              {EMPLOYER_FACILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="p-4 flex items-center gap-3">
                    <Icon className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-sm font-semibold text-slate-800">{item.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* BROWSE BY CATEGORY (Flush, No Gap)                             */}
      
      <CategorySection />
    </div>
  );
}
