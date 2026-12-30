import api from './api';
import type {
  Application,
  DashboardStats,
  Job,
  JobInput,
  PlatformStats,
  PublicUser,
  RegisterInput,
} from '../types';
import { demoApplications, demoJobs, demoPlatformStats, demoUsers } from './demoData';

const isLive = api.isLive();

// Demo-only in-browser state so every dashboard can be previewed without the backend.
const demoState = {
  token: null as string | null,
  users: [...demoUsers],
  jobs: [...demoJobs],
  applications: [...demoApplications],
  currentUserId: null as string | null,
};
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));

export interface AuthResponse {
  user: PublicUser;
  token: string;
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResponse> {
    if (!isLive) {
      await wait();
      if (demoState.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
        throw new Error('An account with this email already exists');
      }
      const user: PublicUser = {
        id: `demo-${Date.now()}`,
        name: input.name,
        email: input.email,
        role: input.role,
        headline: '',
        location: '',
        bio: '',
        skills: [],
        resumeUrl: '',
        companyName: input.role === 'recruiter' ? input.companyName || '' : '',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      demoState.users.push(user);
      demoState.currentUserId = user.id;
      demoState.token = 'demo-token';
      return { user, token: 'demo-token' };
    }
    return api.post<AuthResponse>('/auth/register', input);
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    if (!isLive) {
      await wait();
      const user = demoState.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user || password !== 'password123') {
        throw new Error('Incorrect email or password');
      }
      demoState.currentUserId = user.id;
      demoState.token = 'demo-token';
      return { user, token: 'demo-token' };
    }
    return api.post<AuthResponse>('/auth/login', { email, password });
  },

  async me(): Promise<PublicUser> {
    if (!isLive) {
      const user = demoState.users.find((u) => u.id === demoState.currentUserId);
      if (!user) throw new Error('Not signed in');
      return user;
    }
    const res = await api.get<{ user: PublicUser }>('/auth/me');
    return res.user;
  },

  async updateProfile(patch: Partial<PublicUser>): Promise<PublicUser> {
    if (!isLive) {
      await wait();
      const idx = demoState.users.findIndex((u) => u.id === demoState.currentUserId);
      if (idx === -1) throw new Error('Not signed in');
      demoState.users[idx] = { ...demoState.users[idx], ...patch };
      return demoState.users[idx];
    }
    const res = await api.put<{ user: PublicUser }>('/users/me', patch);
    return res.user;
  },

  logout() {
    demoState.token = null;
    demoState.currentUserId = null;
  },
};

export const jobService = {
  async list(filters: { keyword?: string; category?: string; location?: string; workType?: string } = {}): Promise<Job[]> {
    if (!isLive) {
      await wait();
      let jobs = demoState.jobs.filter((j) => j.status === 'open');
      if (filters.keyword) {
        const k = filters.keyword.toLowerCase();
        jobs = jobs.filter((j) => j.title.toLowerCase().includes(k) || j.company.toLowerCase().includes(k));
      }
      if (filters.category) jobs = jobs.filter((j) => j.category === filters.category);
      if (filters.location) {
        const l = filters.location.toLowerCase();
        jobs = jobs.filter((j) => j.location.toLowerCase().includes(l));
      }
      if (filters.workType) jobs = jobs.filter((j) => j.workType === filters.workType);
      return jobs;
    }
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const res = await api.get<{ jobs: Job[] }>(`/jobs?${params.toString()}`);
    return res.jobs;
  },

  async featured(): Promise<Job[]> {
    if (!isLive) {
      await wait(250);
      return demoState.jobs.filter((j) => j.status === 'open').slice(0, 6);
    }
    const res = await api.get<{ jobs: Job[] }>('/jobs/featured');
    return res.jobs;
  },

  async mine(): Promise<Job[]> {
    if (!isLive) {
      await wait();
      const user = demoState.users.find((u) => u.id === demoState.currentUserId);
      if (user?.role === 'admin') return demoState.jobs;
      return demoState.jobs.filter((j) => j.recruiterId === demoState.currentUserId);
    }
    const res = await api.get<{ jobs: Job[] }>('/jobs/mine');
    return res.jobs;
  },

  async create(input: JobInput): Promise<Job> {
    if (!isLive) {
      await wait();
      const user = demoState.users.find((u) => u.id === demoState.currentUserId);
      const job: Job = {
        id: `demo-${Date.now()}`,
        recruiterId: user?.id || 'unknown',
        status: 'open' as const,
        createdAt: new Date().toISOString(),
        applicantCount: 0,
        shortlistedCount: 0,
        ...input,
        requirements: input.requirements.filter(Boolean),
      };
      demoState.jobs.unshift(job);
      return job;
    }
    const res = await api.post<{ job: Job }>('/jobs', input);
    return res.job;
  },

  async update(id: string, patch: Partial<JobInput> & { status?: Job['status'] }): Promise<Job> {
    if (!isLive) {
      await wait();
      const idx = demoState.jobs.findIndex((j) => j.id === id);
      if (idx === -1) throw new Error('Job not found');
      demoState.jobs[idx] = { ...demoState.jobs[idx], ...patch };
      return demoState.jobs[idx];
    }
    const res = await api.put<{ job: Job }>(`/jobs/${id}`, patch);
    return res.job;
  },

  async remove(id: string): Promise<void> {
    if (!isLive) {
      await wait();
      demoState.jobs = demoState.jobs.filter((j) => j.id !== id);
      demoState.applications = demoState.applications.filter((a) => a.jobId !== id);
      return;
    }
    return api.del<void>(`/jobs/${id}`);
  },
};

export const applicationService = {
  async apply(jobId: string, coverLetter: string, resumeUrl?: string): Promise<Application> {
    if (!isLive) {
      await wait();
      const job = demoState.jobs.find((j) => j.id === jobId);
      if (!job) throw new Error('Job not found');
      if (demoState.applications.some((a) => a.jobId === jobId && a.applicantId === demoState.currentUserId)) {
        throw new Error('You have already applied to this job');
      }
      const app: Application = {
        id: `demo-${Date.now()}`,
        jobId,
        applicantId: demoState.currentUserId || 'unknown',
        coverLetter,
        resumeUrl: resumeUrl || '',
        status: 'pending',
        createdAt: new Date().toISOString(),
        jobTitle: job.title,
        company: job.company,
        applicantName: demoState.users.find((u) => u.id === demoState.currentUserId)?.name || 'You',
        applicantEmail: demoState.users.find((u) => u.id === demoState.currentUserId)?.email || '',
      };
      demoState.applications.push(app);
      job.applicantCount = (job.applicantCount || 0) + 1;
      return app;
    }
    const res = await api.post<{ application: Application }>('/applications', { jobId, coverLetter, resumeUrl });
    return res.application;
  },

  async mine(): Promise<Application[]> {
    if (!isLive) {
      await wait();
      return demoState.applications.filter((a) => a.applicantId === demoState.currentUserId);
    }
    const res = await api.get<{ applications: Application[] }>('/applications/mine');
    return res.applications;
  },

  async forJob(jobId: string): Promise<Application[]> {
    if (!isLive) {
      await wait();
      return demoState.applications.filter((a) => a.jobId === jobId);
    }
    const res = await api.get<{ applications: Application[] }>(`/applications/job/${jobId}`);
    return res.applications;
  },

  async setStatus(id: string, status: Application['status']): Promise<void> {
    if (!isLive) {
      await wait();
      const app = demoState.applications.find((a) => a.id === id);
      if (app) app.status = status;
      return;
    }
    return api.put<void>(`/applications/${id}/status`, { status });
  },
};

export const adminService = {
  async users(role?: string, search?: string): Promise<PublicUser[]> {
    if (!isLive) {
      await wait();
      let users = [...demoState.users];
      if (role) users = users.filter((u) => u.role === role);
      if (search) {
        const s = search.toLowerCase();
        users = users.filter(
          (u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s) || (u.companyName || '').toLowerCase().includes(s)
        );
      }
      return users;
    }
    const params = new URLSearchParams();
    if (role) params.set('role', role);
    if (search) params.set('search', search);
    const res = await api.get<{ users: PublicUser[] }>(`/users?${params.toString()}`);
    return res.users;
  },

  async setUserStatus(id: string, status: 'active' | 'restricted'): Promise<void> {
    if (!isLive) {
      await wait();
      const user = demoState.users.find((u) => u.id === id);
      if (user) user.status = status;
      return;
    }
    return api.put<void>(`/users/${id}/status`, { status });
  },

  async platformStats(): Promise<DashboardStats> {
    if (!isLive) {
      await wait();
      const stats = demoPlatformStats(demoState.users, demoState.jobs, demoState.applications);
      return stats;
    }
    const res = await api.get<{ stats: PlatformStats }>('/stats/platform');
    return res.stats;
  },
};
