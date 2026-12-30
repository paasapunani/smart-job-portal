import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../services';
import { JOB_CATEGORIES } from '../services/demoData';
import { useAuth } from '../context/AuthContext';
import type { Job, JobInput } from '../types';
import { Alert, Button, EmptyState, Field, Input, Select, Spinner, Textarea } from '../components/ui';
import { formatSalary } from '../components/JobCard';
import { Briefcase, Plus, Users, Eye, Pencil, Trash2, X, Power } from 'lucide-react';

const emptyForm: JobInput = {
  title: '',
  company: '',
  description: '',
  requirements: [],
  category: 'Full Stack',
  location: 'Remote',
  workType: 'Remote',
  employmentType: 'Full-time',
  experienceLevel: 'Mid',
  salaryMin: null,
  salaryMax: null,
};

export default function RecruiterDashboardPage() {
  const { user, demoMode } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [form, setForm] = useState<JobInput>(emptyForm);
  const [reqInput, setReqInput] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    jobService
      .mine()
      .then(setJobs)
      .catch(() => setError('Could not load your job postings.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, company: user?.companyName || '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (job: Job) => {
    setEditing(job);
    setForm({
      title: job.title,
      company: job.company,
      description: job.description,
      requirements: [...job.requirements],
      category: job.category,
      location: job.location,
      workType: job.workType,
      employmentType: job.employmentType,
      experienceLevel: job.experienceLevel,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
    });
    setFormError('');
    setModalOpen(true);
  };

  const setField = (key: keyof JobInput, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  const addRequirement = () => {
    const r = reqInput.trim();
    if (r && !form.requirements.includes(r)) setField('requirements', [...form.requirements, r]);
    setReqInput('');
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim() || !form.company.trim() || !form.description.trim()) {
      setFormError('Title, company and description are required.');
      return;
    }
    if (form.salaryMin && form.salaryMax && form.salaryMin > form.salaryMax) {
      setFormError('Minimum salary cannot exceed maximum salary.');
      return;
    }
    setSaving(true);
    try {
      await (editing ? jobService.update(editing.id, form) : jobService.create(form));
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the job posting');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (job: Job) => {
    try {
      await jobService.update(job.id, { status: job.status === 'open' ? 'closed' : 'open' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the posting');
    }
  };

  const remove = async (job: Job) => {
    if (!window.confirm(`Delete "${job.title}"? This also removes its applications. This cannot be undone.`)) return;
    setDeletingId(job.id);
    try {
      await jobService.remove(job.id);
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the posting');
    } finally {
      setDeletingId(null);
    }
  };

  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicantCount || 0), 0);
  const totalShortlisted = jobs.reduce((sum, j) => sum + (j.shortlistedCount || 0), 0);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 animate-fade-in">
      <div className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-navy-300 text-sm">Recruiter dashboard</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold">{user?.companyName || user?.name}</h1>
              <p className="mt-2 text-navy-200">Manage your postings and review candidates.</p>
            </div>
            <Button onClick={openCreate} className="!bg-white !text-navy-900 hover:!bg-navy-100">
              <Plus className="h-4 w-4" /> Post a job
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {error && <Alert kind="error">{error}</Alert>}
        {demoMode && <Alert kind="info">Demo preview mode: postings you create are stored in this browser only.</Alert>}

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Active postings', value: jobs.filter((j) => j.status === 'open').length, icon: <Briefcase className="h-4 w-4" /> },
            { label: 'Total applicants', value: totalApplicants, icon: <Users className="h-4 w-4" /> },
            { label: 'Shortlisted', value: totalShortlisted, icon: <Eye className="h-4 w-4" /> },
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

        {loading ? (
          <Spinner label="Loading postings" />
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No job postings yet"
            message="Create your first posting to start receiving applications from candidates."
            action={
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> Post your first job
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-xl border border-navy-100 shadow-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-semibold text-navy-900">{job.title}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          job.status === 'open' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-navy-100 text-navy-600 border border-navy-200'
                        }`}
                      >
                        {job.status === 'open' ? 'Open' : 'Closed'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-navy-500">
                      {job.category} · {job.location} · {formatSalary(job)}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-sm">
                      <button
                        onClick={() => navigate(`/recruiter/jobs/${job.id}/applicants`)}
                        className="inline-flex items-center gap-1.5 font-medium text-navy-700 hover:text-navy-500 transition-colors"
                      >
                        <Users className="h-4 w-4" /> {job.applicantCount || 0} applicant{(job.applicantCount || 0) === 1 ? '' : 's'}
                      </button>
                      <span className="text-navy-300">|</span>
                      <span className="text-navy-500">{job.shortlistedCount || 0} shortlisted</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="ghost" onClick={() => toggleStatus(job)} title={job.status === 'open' ? 'Close posting' : 'Reopen posting'}>
                      <Power className="h-4 w-4" />
                    </Button>
                    <Button variant="secondary" onClick={() => openEdit(job)}>
                      <Pencil className="h-4 w-4" /> Edit
                    </Button>
                    <Button variant="danger" onClick={() => remove(job)} disabled={deletingId === job.id}>
                      <Trash2 className="h-4 w-4" /> {deletingId === job.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-2xl bg-white rounded-t-2xl sm:rounded-2xl shadow-card-hover p-6 sm:p-8 animate-fade-up max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-navy-900">{editing ? 'Edit job posting' : 'Post a new job'}</h2>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-lg text-navy-400 hover:bg-navy-50" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4">
                <Alert kind="error">{formError}</Alert>
              </div>
            )}

            <form onSubmit={save} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Job title">
                  <Input value={form.title} onChange={(e) => setField('title', e.target.value)} required placeholder="e.g. Senior Frontend Engineer" />
                </Field>
                <Field label="Company">
                  <Input value={form.company} onChange={(e) => setField('company', e.target.value)} required />
                </Field>
                <Field label="Category">
                  <Select value={form.category} onChange={(e) => setField('category', e.target.value)}>
                    {JOB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Location">
                  <Input value={form.location} onChange={(e) => setField('location', e.target.value)} placeholder="City or Remote" />
                </Field>
                <Field label="Work type">
                  <Select value={form.workType} onChange={(e) => setField('workType', e.target.value)}>
                    <option>Remote</option>
                    <option>Hybrid</option>
                    <option>On-site</option>
                  </Select>
                </Field>
                <Field label="Employment type">
                  <Select value={form.employmentType} onChange={(e) => setField('employmentType', e.target.value)}>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </Select>
                </Field>
                <Field label="Experience level">
                  <Select value={form.experienceLevel} onChange={(e) => setField('experienceLevel', e.target.value)}>
                    <option>Entry</option>
                    <option>Mid</option>
                    <option>Senior</option>
                    <option>Lead</option>
                  </Select>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Salary min">
                    <Input
                      type="number"
                      min={0}
                      value={form.salaryMin ?? ''}
                      onChange={(e) => setField('salaryMin', e.target.value ? Number(e.target.value) : null)}
                      placeholder="110000"
                    />
                  </Field>
                  <Field label="Salary max">
                    <Input
                      type="number"
                      min={0}
                      value={form.salaryMax ?? ''}
                      onChange={(e) => setField('salaryMax', e.target.value ? Number(e.target.value) : null)}
                      placeholder="150000"
                    />
                  </Field>
                </div>
              </div>

              <Field label="Description" hint="Describe the role, team and what success looks like.">
                <Textarea value={form.description} onChange={(e) => setField('description', e.target.value)} rows={5} required maxLength={6000} />
              </Field>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-navy-800">Requirements</span>
                <div className="flex gap-2">
                  <Input
                    value={reqInput}
                    onChange={(e) => setReqInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addRequirement();
                      }
                    }}
                    placeholder="e.g. 5+ years with React"
                  />
                  <Button type="button" variant="secondary" onClick={addRequirement}>
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
                {form.requirements.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {form.requirements.map((r, i) => (
                      <li key={`${r}-${i}`} className="flex items-center justify-between rounded-lg bg-navy-50 px-3 py-2 text-sm text-navy-700">
                        {r}
                        <button
                          type="button"
                          onClick={() => setField('requirements', form.requirements.filter((_, idx) => idx !== i))}
                          aria-label={`Remove ${r}`}
                        >
                          <X className="h-3.5 w-3.5 text-navy-400 hover:text-red-500" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save changes' : 'Publish posting'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
