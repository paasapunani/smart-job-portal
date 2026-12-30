import { Link } from 'react-router-dom';
import type { ApplicationStatus, Job } from '../types';
import { BadgeCheck, MapPin, Banknote, Clock } from 'lucide-react';

export const ApplicationStatusBadge = ({ status }: { status: ApplicationStatus }) => {
  const styles: Record<ApplicationStatus, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    hired: 'bg-navy-50 text-navy-700 border-navy-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
};

export const formatSalary = (job: Pick<Job, 'salaryMin' | 'salaryMax'>) => {
  if (!job.salaryMin && !job.salaryMax) return 'Salary not disclosed';
  const fmt = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : n);
  if (job.salaryMin && job.salaryMax) return `$${fmt(job.salaryMin)} - $${fmt(job.salaryMax)}`;
  if (job.salaryMin) return `From $${fmt(job.salaryMin)}`;
  return `Up to $${fmt(job.salaryMax!)}`;
};

const timeAgo = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export default function JobCard({ job, showManageHint = false }: { job: Job; showManageHint?: boolean }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="group block bg-white rounded-xl border border-navy-100 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display font-semibold text-navy-900 group-hover:text-navy-600 transition-colors">{job.title}</h3>
            <p className="mt-0.5 text-sm text-navy-500 flex items-center gap-1">
              {job.company}
              {showManageHint && job.status === 'closed' && (
                <span className="ml-1 rounded-full bg-navy-100 text-navy-600 px-2 py-0.5 text-[11px] font-medium">Closed</span>
              )}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-navy-50 border border-navy-100 text-navy-700 px-2.5 py-1 text-xs font-medium">
            {job.category}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-navy-600">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-navy-400" /> {job.location}
          </span>
          <span className="flex items-center gap-1.5">
            <BadgeCheck className="h-4 w-4 text-navy-400" /> {job.workType}
          </span>
          <span className="flex items-center gap-1.5">
            <Banknote className="h-4 w-4 text-navy-400" /> {formatSalary(job)}
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-navy-50 flex items-center justify-between text-xs text-navy-400">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {timeAgo(job.createdAt)}
          </span>
          <span>
            {job.experienceLevel} · {job.employmentType}
          </span>
        </div>
      </div>
    </Link>
  );
}
