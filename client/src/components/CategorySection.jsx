import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

// eslint-disable-next-line react-refresh/only-export-components
export const JOB_CATEGORIES = [
  'IT & Software',
  'Web & MERN Stack',
  'Frontend & UI',
  'Backend & API',
  'Design & Creative',
  'Digital Marketing',
  'Engineering',
  'Data & Operations',
  'Finance & Accounting',
  'HR & Management',
];

const CATEGORY_LINKS = [
  ...JOB_CATEGORIES.map((label) => ({
    label,
    to: `/jobs?category=${encodeURIComponent(label)}`,
  })),
  { label: 'Internships', to: '/jobs?jobType=internship' },
  { label: 'Remote Roles', to: '/jobs?workplaceType=remote' },
];

export default function CategorySection({ embedded = false }) {
  return (
    <section
      className={
        embedded
          ? 'border-b border-slate-200 bg-white'
          : 'max-w-7xl mx-auto border-x border-b border-slate-200 bg-white'
      }
    >
      <div className="px-6 py-4 sm:py-5 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50/60">
        <h2 className="text-sm sm:text-base font-bold text-slate-900">
          Browse by Category
        </h2>
        <Link
          to="/jobs"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          All Categories
        </Link>
      </div>

      <div className="flex flex-wrap p-2">
        {CATEGORY_LINKS.map((cat) => (
          <Link
            key={cat.label}
            to={cat.to}
            className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 px-4 py-3 bg-white hover:bg-slate-800 hover:text-white text-slate-800 transition-colors flex items-center justify-between group"
          >
            <span className="text-xs sm:text-sm font-semibold truncate">{cat.label}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white shrink-0 transition-colors" />
          </Link>
        ))}
      </div>
    </section>
  );
}
