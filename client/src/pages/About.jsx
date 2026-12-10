import { Link } from 'react-router-dom';
import {
  SlidersHorizontal,
  CheckCircle2,
  Bookmark,
  Bell,
  Building2,
  Briefcase,
  FileText,
  UserCheck,
  ArrowRight,
} from 'lucide-react';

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

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Build Your Profile',
    desc: 'Add your university, skills, GitHub, and default resume URL.',
    icon: UserCheck,
  },
  {
    step: '02',
    title: 'Filter & Save Jobs',
    desc: 'Search by role, remote, or fresher level and bookmark favorites.',
    icon: Bookmark,
  },
  {
    step: '03',
    title: 'Apply in Seconds',
    desc: 'Submit your resume and cover note with one click.',
    icon: FileText,
  },
  {
    step: '04',
    title: 'Track Live Status',
    desc: 'Get notified instantly when shortlisted or reviewed.',
    icon: Bell,
  },
];

export default function About() {
  return (
    <div className="bg-[#FAFAFA] min-h-screen text-slate-900">
      <div className="max-w-5xl mx-auto border-x border-b border-slate-200 bg-white">
        {/* Header */}
        <div className="p-6 sm:p-10 border-b border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
            About NextHire
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight mb-4">
            Transparent hiring for the next generation of talent.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            NextHire connects emerging developers, fresh graduates, and ambitious companies
            with transparent, real-time hiring. Traditional job boards are cluttered and
            silent — especially for entry-level talent. NextHire focuses on genuine
            internships and fresher-friendly openings, and keeps candidates updated at
            every step of the application journey instead of leaving them guessing.
          </p>
        </div>

        {/* Who it is for */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200">
          <div className="p-6 sm:p-8 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              For Job Seekers
            </h2>
            <ul className="space-y-3">
              {SEEKER_FACILITIES.map((item) => (
                <li key={item.title} className="flex items-center gap-3 text-sm text-slate-700">
                  <item.icon className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{item.title}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              For Employers
            </h2>
            <ul className="space-y-3">
              {EMPLOYER_FACILITIES.map((item) => (
                <li key={item.title} className="flex items-center gap-3 text-sm text-slate-700">
                  <item.icon className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{item.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* How it works */}
        <div className="p-6 sm:p-10 border-b border-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.step}>
                <p className="text-xs font-bold text-blue-600 mb-2">{step.step}</p>
                <step.icon className="w-5 h-5 text-slate-900 mb-2" />
                <h3 className="text-sm font-bold text-slate-900 mb-1">{step.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="p-6 sm:p-10 flex flex-wrap items-center gap-3 bg-slate-50/60">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            <span>Explore Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
          >
            <span>Post a Job</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
