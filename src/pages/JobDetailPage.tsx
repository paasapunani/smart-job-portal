import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { applicationService, jobService } from '../services';
import type { Job } from '../types';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Field, Spinner, Textarea, Input } from '../components/ui';
import { formatSalary } from '../components/JobCard';
import { ArrowLeft, MapPin, BadgeCheck, Banknote, Clock, Building2, CalendarClock, CheckCircle2 } from 'lucide-react';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, demoMode } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [applyBusy, setApplyBusy] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    jobService
      .list()
      .then((jobs) => {
        if (cancelled) return;
        const found = jobs.find((j) => j.id === id) || null;
        if (!found) {
          // In live mode fetch directly; in demo mode fall back to demo jobs including closed ones.
          return jobService.list().then(() => {
            setJob(null);
          });
        }
        setJob(found);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load this job.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== 'seeker' || !id) return;
    let cancelled = false;
    applicationService
      .mine()
      .then((apps) => {
        if (!cancelled && apps.some((a) => a.jobId === id)) setApplied(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user, id]);

  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError('');
    setApplyBusy(true);
    try {
      await applicationService.apply(id!, coverLetter.trim(), resumeUrl.trim() || undefined);
      setApplied(true);
      setApplyOpen(false);
    } catch (err) {
      setApplyError(err instanceof Error ? err.message : 'Could not submit application');
    } finally {
      setApplyBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-navy-50">
        <Spinner label="Loading job" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-[60vh] bg-navy-50 flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="font-display text-2xl font-bold text-navy-900">{error || 'Job not found'}</p>
        <p className="text-navy-500">It may have been filled or removed.</p>
        <Button onClick={() => navigate('/jobs')}>
          <ArrowLeft className="h-4 w-4" /> Back to jobs
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 animate-fade-in">
      <div className="bg-navy-950 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
          <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm text-navy-300 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> All jobs
          </Link>
          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold">{job.title}</h1>
              <p className="mt-2 text-navy-200 flex items-center gap-2">
                <Building2 className="h-4 w-4" /> {job.company}
              </p>
            </div>
            {user?.role === 'seeker' ? (
              applied ? (
                <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-4 py-2.5 text-sm font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Application submitted
                </span>
              ) : job.status === 'open' ? (
                <Button onClick={() => setApplyOpen(true)} className="!bg-white !text-navy-900 hover:!bg-navy-100">
                  Apply now
                </Button>
              ) : (
                <span className="rounded-lg bg-navy-800 px-4 py-2.5 text-sm text-navy-300">No longer accepting applications</span>
              )
            ) : !user ? (
              <Link
                to="/login"
                className="inline-flex items-center rounded-lg bg-white text-navy-900 px-5 py-2.5 text-sm font-semibold hover:bg-navy-100 transition-colors"
              >
                Sign in to apply
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl border border-navy-100 p-6 shadow-card">
            <h2 className="font-display font-semibold text-navy-900">About this role</h2>
            <p className="mt-3 text-navy-700 leading-relaxed whitespace-pre-line">{job.description}</p>
          </section>

          {job.requirements.length > 0 && (
            <section className="bg-white rounded-xl border border-navy-100 p-6 shadow-card">
              <h2 className="font-display font-semibold text-navy-900">What we're looking for</h2>
              <ul className="mt-3 space-y-2">
                {job.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-navy-700 text-sm">
                    <BadgeCheck className="h-4 w-4 text-navy-500 mt-0.5 shrink-0" />
                    {req}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <div className="bg-white rounded-xl border border-navy-100 p-6 shadow-card space-y-4 text-sm">
            <h2 className="font-display font-semibold text-navy-900">Job overview</h2>
            {[
              { icon: <MapPin className="h-4 w-4" />, label: 'Location', value: job.location },
              { icon: <BadgeCheck className="h-4 w-4" />, label: 'Work type', value: job.workType },
              { icon: <Clock className="h-4 w-4" />, label: 'Experience', value: `${job.experienceLevel} level` },
              { icon: <Banknote className="h-4 w-4" />, label: 'Salary', value: formatSalary(job) },
              { icon: <CalendarClock className="h-4 w-4" />, label: 'Posted', value: new Date(job.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) },
            ].map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-3 pb-3 border-b border-navy-50 last:border-0 last:pb-0">
                <span className="flex items-center gap-2 text-navy-500">
                  <span className="text-navy-400">{row.icon}</span> {row.label}
                </span>
                <span className="font-medium text-navy-900 text-right">{row.value}</span>
              </div>
            ))}
          </div>

          {demoMode && user?.role === 'seeker' && !applied && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Demo preview mode: applying records the application in this browser only.
            </p>
          )}
        </aside>
      </div>

      {/* Apply drawer */}
      {applyOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setApplyOpen(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-card-hover p-6 sm:p-8 animate-fade-up max-h-[90vh] overflow-y-auto">
            <h2 className="font-display text-xl font-bold text-navy-900">Apply to {job.title}</h2>
            <p className="mt-1 text-sm text-navy-500">{job.company} · {job.location}</p>

            {applyError && (
              <div className="mt-4">
                <Alert kind="error">{applyError}</Alert>
              </div>
            )}

            <form onSubmit={submitApplication} className="mt-5 space-y-4">
              <Field label="Cover letter" hint="Introduce yourself and explain why you're a great fit.">
                <Textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={6}
                  required
                  maxLength={3000}
                  placeholder="Hi team, I'm excited about this role because..."
                />
              </Field>
              <Field label="Resume link (optional)">
                <Input
                  type="url"
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  placeholder="https://your-resume-link.pdf"
                />
              </Field>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={() => setApplyOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={applyBusy} className="flex-1">
                  {applyBusy ? 'Submitting...' : 'Submit application'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
