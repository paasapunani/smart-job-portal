import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationService } from '../services';
import { useAuth } from '../context/AuthContext';
import type { Application, ApplicationStatus } from '../types';
import { ApplicationStatusBadge } from '../components/JobCard';
import { Alert, EmptyState, Spinner, Button } from '../components/ui';
import { Briefcase, Eye, FileText, TrendingUp } from 'lucide-react';

const statusFlow: ApplicationStatus[] = ['pending', 'shortlisted', 'rejected', 'hired'];

export default function SeekerDashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    applicationService
      .mine()
      .then((apps) => {
        setApplications(apps);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your dashboard. Please refresh.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    { label: 'Applications', value: applications.length, icon: <FileText className="h-4 w-4" /> },
    { label: 'Shortlisted', value: applications.filter((a) => a.status === 'shortlisted').length, icon: <Eye className="h-4 w-4" /> },
    { label: 'Offers / hired', value: applications.filter((a) => a.status === 'hired').length, icon: <TrendingUp className="h-4 w-4" /> },
    { label: 'In review', value: applications.filter((a) => a.status === 'pending').length, icon: <Briefcase className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 animate-fade-in">
      <div className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-navy-300 text-sm">Job seeker dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Welcome back, {user?.name.split(' ')[0]}</h1>
          <p className="mt-2 text-navy-200">Track your applications and discover your next opportunity.</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {error && <Alert kind="error">{error}</Alert>}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-navy-100 p-5 shadow-card">
              <div className="flex items-center gap-2 text-navy-500">
                <span className="text-navy-400">{s.icon}</span>
                <span className="text-xs font-medium">{s.label}</span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Applications */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-navy-900">My applications</h2>
            <Link to="/jobs" className="text-sm font-semibold text-navy-700 hover:text-navy-500">
              Browse more jobs
            </Link>
          </div>

          {loading ? (
            <Spinner label="Loading applications" />
          ) : applications.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No applications yet"
                message="When you apply to a job it will show up here with live status updates from recruiters."
                action={
                  <Link to="/jobs">
                    <Button>Find your first job</Button>
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="bg-white rounded-xl border border-navy-100 shadow-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link to={`/jobs/${app.jobId}`} className="font-semibold text-navy-900 hover:text-navy-600 transition-colors">
                        {app.jobTitle || 'Job'}
                      </Link>
                      <p className="text-sm text-navy-500">
                        {app.company} · Applied {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <ApplicationStatusBadge status={app.status} />
                  </div>

                  {/* Status progress */}
                  <div className="mt-4 flex items-center gap-1.5">
                    {statusFlow.map((s, i) => {
                      const reached = statusFlow.indexOf(app.status) >= i;
                      return (
                        <div key={s} className="flex-1">
                          <div className={`h-1.5 rounded-full ${reached ? (s === 'rejected' ? 'bg-red-400' : 'bg-navy-500') : 'bg-navy-100'}`} />
                          <p className={`mt-1 text-[10px] capitalize ${reached ? 'text-navy-700 font-medium' : 'text-navy-400'}`}>{s}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
