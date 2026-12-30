import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { applicationService, jobService } from '../services';
import { useAuth } from '../context/AuthContext';
import type { Application, Job } from '../types';
import { Alert, Button, EmptyState, Spinner } from '../components/ui';
import { ApplicationStatusBadge } from '../components/JobCard';
import { ArrowLeft, Users, Eye, Building2, ThumbsUp, XCircle, Award } from 'lucide-react';

export default function JobApplicantsPage() {
  const { demoMode } = useAuth();
  const { jobId } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Application | null>(null);

  const load = () => {
    if (!jobId) return;
    setLoading(true);
    Promise.all([applicationService.forJob(jobId), jobService.mine()])
      .then(([apps, myJobs]) => {
        setApplications(apps);
        setJob(myJobs.find((j) => j.id === jobId) || null);
      })
      .catch(() => setError('Could not load applicants. Please try again.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [jobId]);

  const updateStatus = async (id: string, status: Application['status']) => {
    setUpdatingId(id);
    try {
      await applicationService.setStatus(id, status);
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      setSelected((sel) => (sel && sel.id === id ? { ...sel, status } : sel));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    total: applications.length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
    hired: applications.filter((a) => a.status === 'hired').length,
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-navy-50">
        <Spinner label="Loading applicants" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 animate-fade-in">
      <div className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <Link to="/recruiter" className="inline-flex items-center gap-1.5 text-sm text-navy-300 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
          <h1 className="mt-4 font-display text-2xl md:text-3xl font-bold">{job?.title || 'Applicants'}</h1>
          <p className="mt-1.5 text-navy-200 flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4" /> {job?.company || 'Your posting'} · Review and manage candidates
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-5">
            <Alert kind="error">{error}</Alert>
          </div>
        )}
        {demoMode && (
          <div className="mb-5">
            <Alert kind="info">Demo preview mode: candidate decisions are stored in this browser only.</Alert>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total applicants', value: counts.total, icon: <Users className="h-4 w-4" /> },
            { label: 'Shortlisted', value: counts.shortlisted, icon: <ThumbsUp className="h-4 w-4" /> },
            { label: 'Rejected', value: counts.rejected, icon: <XCircle className="h-4 w-4" /> },
            { label: 'Hired', value: counts.hired, icon: <Award className="h-4 w-4" /> },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-navy-100 p-5 shadow-card">
              <div className="flex items-center gap-2 text-navy-500">
                <span className="text-navy-400">{s.icon}</span>
                <span className="text-xs font-medium">{s.label}</span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900">{s.value}</p>
            </div>
          ))}
        </div>

        {applications.length === 0 ? (
          <EmptyState
            title="No applicants yet"
            message="Share your job posting to start receiving applications. Candidates appear here in real time."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              {applications.map((app) => (
                <button
                  key={app.id}
                  onClick={() => setSelected(app)}
                  className={`w-full text-left bg-white rounded-xl border p-5 shadow-card transition-all hover:shadow-card-hover ${
                    selected?.id === app.id ? 'border-navy-500 ring-2 ring-navy-500/20' : 'border-navy-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-navy-900">{app.applicantName}</p>
                      <p className="text-sm text-navy-500">{app.applicantEmail}</p>
                    </div>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="mt-2.5 text-xs text-navy-400">
                    Applied {new Date(app.createdAt).toLocaleDateString()} · {app.resumeUrl ? 'Resume attached' : 'No resume'}
                  </p>
                </button>
              ))}
            </div>

            {/* Candidate detail */}
            <div className="lg:sticky lg:top-24 h-fit">
              {selected ? (
                <div className="bg-white rounded-xl border border-navy-100 shadow-card p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl font-bold text-navy-900">{selected.applicantName}</h2>
                      <p className="text-sm text-navy-500">{selected.applicantEmail}</p>
                    </div>
                    <ApplicationStatusBadge status={selected.status} />
                  </div>

                  {selected.resumeUrl && (
                    <a
                      href={selected.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-500"
                    >
                      <Eye className="h-4 w-4" /> View resume
                    </a>
                  )}

                  <div className="mt-5">
                    <p className="text-sm font-semibold text-navy-800">Cover letter</p>
                    <p className="mt-2 text-sm text-navy-600 leading-relaxed bg-navy-50 rounded-lg p-4 whitespace-pre-line">
                      {selected.coverLetter || 'No cover letter provided.'}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-2">
                    <Button
                      variant="secondary"
                      disabled={updatingId === selected.id || selected.status === 'shortlisted'}
                      onClick={() => updateStatus(selected.id, 'shortlisted')}
                      className="!text-emerald-700 !border-emerald-200 hover:!bg-emerald-50"
                    >
                      <ThumbsUp className="h-4 w-4" /> Shortlist
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={updatingId === selected.id || selected.status === 'rejected'}
                      onClick={() => updateStatus(selected.id, 'rejected')}
                      className="!text-red-700 !border-red-200 hover:!bg-red-50"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </Button>
                    <Button
                      disabled={updatingId === selected.id || selected.status === 'hired'}
                      onClick={() => updateStatus(selected.id, 'hired')}
                    >
                      <Award className="h-4 w-4" /> Hire
                    </Button>
                  </div>
                  <p className="mt-3 text-center text-xs text-navy-400">Candidates are notified of status changes instantly.</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-dashed border-navy-200 p-10 text-center text-navy-500 text-sm">
                  Select a candidate to review their application.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
