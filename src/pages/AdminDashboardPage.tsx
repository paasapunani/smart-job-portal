import { useEffect, useState } from 'react';
import { adminService, jobService } from '../services';
import { useAuth } from '../context/AuthContext';
import type { PlatformStats, PublicUser } from '../types';
import { Alert, Button, EmptyState, Input, Select, Spinner } from '../components/ui';
import { formatSalary } from '../components/JobCard';
import { Briefcase, Users, FileText, Ban, RotateCcw, Trash2, Building2, Search } from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, demoMode } = useAuth();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [jobs, setJobs] = useState<{ id: string; title: string; company: string; category: string; location: string; status: string; salaryMin: number | null; salaryMax: number | null; applicantCount?: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'overview' | 'users' | 'jobs'>('overview');
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = () => {
    adminService
      .users(roleFilter || undefined, search.trim() || undefined)
      .then(setUsers)
      .catch(() => setError('Could not load users.'));
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([adminService.platformStats(), adminService.users(), jobService.mine()])
      .then(([s, u, j]) => {
        setStats(s);
        setUsers(u);
        setJobs(j as typeof jobs);
      })
      .catch(() => setError('Could not load admin data. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(loadUsers, [roleFilter, search]);

  const setUserStatus = async (id: string, status: 'active' | 'restricted') => {
    setBusyId(id);
    try {
      await adminService.setUserStatus(id, status);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the account');
    } finally {
      setBusyId(null);
    }
  };

  const toggleJob = async (id: string, current: string) => {
    setBusyId(id);
    try {
      await jobService.update(id, { status: current === 'open' ? 'closed' : 'open' });
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: current === 'open' ? 'closed' : 'open' } : j)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the posting');
    } finally {
      setBusyId(null);
    }
  };

  const deleteJob = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}" and all of its applications? This cannot be undone.`)) return;
    setBusyId(id);
    try {
      await jobService.remove(id);
      setJobs((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the posting');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-navy-50">
        <Spinner label="Loading admin dashboard" />
      </div>
    );
  }

  const maxCategory = Math.max(1, ...(stats?.jobsByCategory.map((c) => c.count) || [1]));
  const statusColors: Record<string, string> = {
    pending: 'bg-amber-400',
    shortlisted: 'bg-emerald-400',
    rejected: 'bg-red-400',
    hired: 'bg-navy-400',
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 animate-fade-in">
      <div className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-navy-300 text-sm">Admin dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Platform administration</h1>
          <p className="mt-2 text-navy-200">Signed in as {user?.email} · full platform oversight</p>

          <div className="mt-6 flex gap-1.5">
            {(
              [
                ['overview', 'Overview'],
                ['users', 'Users'],
                ['jobs', 'Job postings'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  tab === key ? 'bg-white text-navy-900' : 'bg-navy-800 text-navy-200 hover:bg-navy-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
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
            <Alert kind="info">Demo preview mode: admin actions are stored in this browser only.</Alert>
          </div>
        )}

        {tab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total users', value: stats.totalUsers, icon: <Users className="h-4 w-4" /> },
                { label: 'Job postings', value: stats.totalJobs, icon: <Briefcase className="h-4 w-4" /> },
                { label: 'Open postings', value: stats.openJobs, icon: <Briefcase className="h-4 w-4" /> },
                { label: 'Applications', value: stats.totalApplications, icon: <FileText className="h-4 w-4" /> },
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

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="bg-white rounded-xl border border-navy-100 p-6 shadow-card">
                <h2 className="font-display font-semibold text-navy-900">Jobs by category</h2>
                <div className="mt-4 space-y-3">
                  {stats.jobsByCategory.length === 0 && <p className="text-sm text-navy-400">No postings yet.</p>}
                  {stats.jobsByCategory.map((c) => (
                    <div key={c._id}>
                      <div className="flex justify-between text-sm">
                        <span className="text-navy-700">{c._id}</span>
                        <span className="font-medium text-navy-900">{c.count}</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-navy-100">
                        <div className="h-2 rounded-full bg-navy-500 transition-all" style={{ width: `${(c.count / maxCategory) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-navy-100 p-6 shadow-card">
                <h2 className="font-display font-semibold text-navy-900">Applications by status</h2>
                <div className="mt-4 space-y-3">
                  {stats.applicationsByStatus.length === 0 && <p className="text-sm text-navy-400">No applications yet.</p>}
                  {stats.applicationsByStatus.map((s) => (
                    <div key={s._id} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm text-navy-700 capitalize">
                        <span className={`h-2.5 w-2.5 rounded-full ${statusColors[s._id] || 'bg-navy-300'}`} />
                        {s._id}
                      </span>
                      <span className="font-medium text-navy-900">{s.count}</span>
                    </div>
                  ))}
                </div>

                <h3 className="mt-6 text-sm font-semibold text-navy-800">Latest signups</h3>
                <ul className="mt-2 divide-y divide-navy-50">
                  {stats.latestUsers.map((u) => (
                    <li key={u.id} className="flex items-center justify-between py-2 text-sm">
                      <span className="text-navy-800">{u.name}</span>
                      <span className="text-xs capitalize text-navy-400">{u.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email or company" className="!pl-10" />
              </div>
              <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="sm:w-44">
                <option value="">All roles</option>
                <option value="seeker">Job seekers</option>
                <option value="recruiter">Recruiters</option>
                <option value="admin">Admins</option>
              </Select>
            </div>

            {users.length === 0 ? (
              <EmptyState title="No users found" message="Try a different search or role filter." />
            ) : (
              <div className="bg-white rounded-xl border border-navy-100 shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-navy-50 text-left text-xs uppercase tracking-wide text-navy-500">
                        <th className="px-5 py-3 font-semibold">User</th>
                        <th className="px-5 py-3 font-semibold">Role</th>
                        <th className="px-5 py-3 font-semibold">Joined</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy-50">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-navy-50/50">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-navy-900">{u.name}</p>
                            <p className="text-xs text-navy-400">{u.email}</p>
                          </td>
                          <td className="px-5 py-3.5 capitalize text-navy-700">{u.role}</td>
                          <td className="px-5 py-3.5 text-navy-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                u.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {u.id === user?.id ? (
                              <span className="text-xs text-navy-400">You</span>
                            ) : u.status === 'active' ? (
                              <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" disabled={busyId === u.id} onClick={() => setUserStatus(u.id, 'restricted')}>
                                <Ban className="h-3.5 w-3.5" /> Restrict
                              </Button>
                            ) : (
                              <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" disabled={busyId === u.id} onClick={() => setUserStatus(u.id, 'active')}>
                                <RotateCcw className="h-3.5 w-3.5" /> Restore
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'jobs' && (
          <div className="space-y-3">
            {jobs.length === 0 ? (
              <EmptyState title="No job postings" message="No postings exist on the platform yet." />
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="bg-white rounded-xl border border-navy-100 shadow-card p-5 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-semibold text-navy-900">{job.title}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          job.status === 'open' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-navy-100 text-navy-600 border border-navy-200'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-navy-500 flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" /> {job.company} · {job.category} · {job.location} · {formatSalary({ salaryMin: job.salaryMin, salaryMax: job.salaryMax })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" disabled={busyId === job.id} onClick={() => toggleJob(job.id, job.status)}>
                      {job.status === 'open' ? 'Close' : 'Reopen'}
                    </Button>
                    <Button variant="danger" className="!px-3 !py-1.5 !text-xs" disabled={busyId === job.id} onClick={() => deleteJob(job.id, job.title)}>
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
