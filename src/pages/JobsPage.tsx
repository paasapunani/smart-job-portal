import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jobService } from '../services';
import { JOB_CATEGORIES } from '../services/demoData';
import type { Job } from '../types';
import JobCard from '../components/JobCard';
import { Alert, EmptyState, Input, Select, Spinner, Button } from '../components/ui';
import { Search, MapPin, X } from 'lucide-react';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [workType, setWorkType] = useState(searchParams.get('workType') || '');

  useEffect(() => {
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (category) params.set('category', category);
    if (location) params.set('location', location);
    if (workType) params.set('workType', workType);
    setSearchParams(params, { replace: true });

    setLoading(true);
    setError('');
    let cancelled = false;
    jobService
      .list({ keyword, category, location, workType })
      .then((res) => {
        if (!cancelled) setJobs(res);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load jobs. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [keyword, category, location, workType]);

  const activeFilters = useMemo(
    () => [keyword && `Keyword: ${keyword}`, category && category, location && `Near: ${location}`, workType && workType].filter(Boolean) as string[],
    [keyword, category, location, workType]
  );

  const clearAll = () => {
    setKeyword('');
    setCategory('');
    setLocation('');
    setWorkType('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 animate-fade-in">
      {/* Search header */}
      <div className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="font-display text-3xl font-bold">Browse jobs</h1>
          <p className="mt-1.5 text-navy-200">Filter open roles by what matters to you.</p>
          <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search title or company"
                className="!bg-white/95 !border-transparent !pl-10 !text-navy-900 placeholder:!text-navy-400"
                aria-label="Search title or company"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or 'Remote'"
                className="!bg-white/95 !border-transparent !pl-10 !text-navy-900 placeholder:!text-navy-400"
                aria-label="Location filter"
              />
            </div>
            <Select
              value={workType}
              onChange={(e) => setWorkType(e.target.value)}
              className="!bg-white/95 !border-transparent !text-navy-900"
              aria-label="Work type filter"
            >
              <option value="">Any work type</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Category sidebar */}
          <aside className="lg:w-56 shrink-0">
            <div className="bg-white rounded-xl border border-navy-100 p-4 lg:sticky lg:top-24">
              <p className="text-sm font-semibold text-navy-900 mb-2.5">Category</p>
              <div className="flex lg:flex-col flex-wrap gap-1.5">
                <button
                  onClick={() => setCategory('')}
                  className={`rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
                    category === '' ? 'bg-navy-700 text-white font-medium' : 'text-navy-600 hover:bg-navy-50'
                  }`}
                >
                  All categories
                </button>
                {JOB_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat === category ? '' : cat)}
                    className={`rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
                      category === cat ? 'bg-navy-700 text-white font-medium' : 'text-navy-600 hover:bg-navy-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <p className="text-sm text-navy-600">
                {loading ? 'Searching...' : `${jobs.length} ${jobs.length === 1 ? 'job' : 'jobs'} found`}
              </p>
              {activeFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {activeFilters.map((f) => (
                    <span key={f} className="inline-flex items-center gap-1 rounded-full bg-navy-100 text-navy-700 px-3 py-1 text-xs font-medium">
                      {f}
                    </span>
                  ))}
                  <button
                    onClick={clearAll}
                    className="inline-flex items-center gap-1 rounded-full border border-navy-200 text-navy-600 px-3 py-1 text-xs font-medium hover:bg-navy-50 transition-colors"
                  >
                    <X className="h-3 w-3" /> Clear
                  </button>
                </div>
              )}
            </div>

            {error && <Alert kind="error">{error}</Alert>}
            {loading ? (
              <Spinner label="Finding jobs" />
            ) : jobs.length === 0 ? (
              <EmptyState
                title="No jobs match those filters"
                message="Try broadening your search - remove a filter or search a different keyword."
                action={
                  <Button variant="secondary" onClick={clearAll}>
                    Clear all filters
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
