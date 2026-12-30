import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobService } from '../services';
import { JOB_CATEGORIES } from '../services/demoData';
import type { Job } from '../types';
import JobCard from '../components/JobCard';
import { Alert, Input, Spinner } from '../components/ui';
import { ArrowRight, Search, MapPin, Users, Briefcase, Building2, Sparkles } from 'lucide-react';

const categoryIcons: Record<string, JSX.Element> = {
  'Software Engineering': <Briefcase className="h-5 w-5" />,
  Frontend: <Sparkles className="h-5 w-5" />,
  Backend: <Briefcase className="h-5 w-5" />,
  'Full Stack': <Briefcase className="h-5 w-5" />,
  Mobile: <Sparkles className="h-5 w-5" />,
  'Data & AI': <Sparkles className="h-5 w-5" />,
  'DevOps & Cloud': <Building2 className="h-5 w-5" />,
  'Product & Design': <Sparkles className="h-5 w-5" />,
  'QA & Testing': <BadgeIcon />,
  Other: <Briefcase className="h-5 w-5" />,
};

function BadgeIcon() {
  return <Users className="h-5 w-5" />;
}

export default function HomePage() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    let cancelled = false;
    jobService
      .featured()
      .then((jobs) => {
        if (!cancelled) setFeatured(jobs);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load featured jobs. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, #5c8bc7 0, transparent 45%), radial-gradient(circle at 75% 65%, #3a6db2 0, transparent 50%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-800/80 border border-navy-700 px-3 py-1 text-xs font-medium text-navy-100">
              <Sparkles className="h-3.5 w-3.5 text-navy-300" /> Your next role starts here
            </span>
            <h1 className="mt-5 font-display text-4xl md:text-6xl font-bold leading-[1.1] tracking-tight">
              Find the job that
              <span className="text-navy-300"> fits your life</span>
            </h1>
            <p className="mt-5 text-lg text-navy-200 leading-relaxed max-w-xl">
              CareerConnect connects software professionals with teams worth joining. Search open roles, apply in
              minutes, and track every application in one place.
            </p>

            <form onSubmit={submitSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                <Input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title or company"
                  className="!bg-white/95 !border-transparent !pl-10 !text-navy-900 placeholder:!text-navy-400"
                  aria-label="Job title or company"
                />
              </div>
              <div className="relative flex-1 sm:max-w-[220px]">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location"
                  className="!bg-white/95 !border-transparent !pl-10 !text-navy-900 placeholder:!text-navy-400"
                  aria-label="Location"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-navy-900 px-6 py-2.5 text-sm font-semibold hover:bg-navy-100 transition-colors"
              >
                Search <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md text-center sm:text-left">
              {[
                { icon: <Briefcase className="h-4 w-4" />, label: 'Live job postings' },
                { icon: <Building2 className="h-4 w-4" />, label: 'Hiring companies' },
                { icon: <Users className="h-4 w-4" />, label: 'Active candidates' },
              ].map((s) => (
                <div key={s.label} className="flex flex-col sm:items-start items-center gap-1 text-navy-200">
                  <span className="text-navy-300">{s.icon}</span>
                  <span className="text-xs font-medium">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="rounded-2xl bg-white shadow-card border border-navy-100 p-6 md:p-8">
          <h2 className="font-display text-lg font-semibold text-navy-900">Explore by category</h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {JOB_CATEGORIES.filter((c) => c !== 'Other').map((cat) => (
              <Link
                key={cat}
                to={`/jobs?category=${encodeURIComponent(cat)}`}
                className="flex items-center gap-2.5 rounded-lg border border-navy-100 bg-navy-50/50 px-3.5 py-3 text-sm font-medium text-navy-800 hover:border-navy-300 hover:bg-navy-50 transition-colors"
              >
                <span className="text-navy-600">{categoryIcons[cat] || <Briefcase className="h-5 w-5" />}</span>
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured jobs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-navy-900">Featured jobs</h2>
            <p className="mt-1.5 text-navy-500">Fresh openings from teams hiring right now.</p>
          </div>
          <Link to="/jobs" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-500">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {error && (
          <div className="mt-6">
            <Alert kind="error">{error}</Alert>
          </div>
        )}
        {loading ? (
          <Spinner label="Loading featured jobs" />
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        <div className="mt-8 sm:hidden text-center">
          <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700">
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-center">How CareerConnect works</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                title: 'Create your profile',
                body: 'Sign up as a job seeker or recruiter. Add your skills, headline and resume link in under two minutes.',
              },
              {
                title: 'Search and apply',
                body: 'Filter jobs by category, location and work style. Apply with a cover letter and track your status.',
              },
              {
                title: 'Move faster',
                body: 'Recruiters shortlist, reject or hire directly. You see every status change the moment it happens.',
              },
            ].map((step, i) => (
              <div key={step.title} className="relative rounded-xl border border-navy-700/60 bg-navy-800/50 p-6">
                <span className="absolute -top-3 left-6 rounded-full bg-navy-300 px-3 py-0.5 text-xs font-bold text-navy-950">
                  Step {i + 1}
                </span>
                <h3 className="font-display font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-200">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-white text-navy-900 px-6 py-3 text-sm font-semibold hover:bg-navy-100 transition-colors"
            >
              Get started free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
