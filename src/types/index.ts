export type Role = 'seeker' | 'recruiter' | 'admin';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  headline: string;
  location: string;
  bio: string;
  skills: string[];
  resumeUrl: string;
  companyName: string;
  status: 'active' | 'restricted';
  createdAt: string;
}

export type JobCategory =
  | 'Software Engineering'
  | 'Frontend'
  | 'Backend'
  | 'Full Stack'
  | 'Mobile'
  | 'Data & AI'
  | 'DevOps & Cloud'
  | 'Product & Design'
  | 'QA & Testing'
  | 'Other';

export interface Job {
  id: string;
  recruiterId: string;
  title: string;
  company: string;
  description: string;
  requirements: string[];
  category: JobCategory | string;
  location: string;
  workType: 'Remote' | 'On-site' | 'Hybrid';
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  experienceLevel: 'Entry' | 'Mid' | 'Senior' | 'Lead';
  salaryMin: number | null;
  salaryMax: number | null;
  status: 'open' | 'closed';
  createdAt: string;
  applicantCount?: number;
  shortlistedCount?: number;
}

export interface JobInput {
  title: string;
  company: string;
  description: string;
  requirements: string[];
  category: string;
  location: string;
  workType: Job['workType'];
  employmentType: Job['employmentType'];
  experienceLevel: Job['experienceLevel'];
  salaryMin: number | null;
  salaryMax: number | null;
}

export type ApplicationStatus = 'pending' | 'shortlisted' | 'rejected' | 'hired';

export interface Application {
  id: string;
  jobId: string;
  applicantId: string;
  coverLetter: string;
  resumeUrl: string;
  status: ApplicationStatus;
  createdAt: string;
  jobTitle: string;
  company: string;
  applicantName: string;
  applicantEmail: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'seeker' | 'recruiter';
  companyName?: string;
}

export interface PlatformStats {
  totalUsers: number;
  totalSeekers: number;
  totalRecruiters: number;
  totalJobs: number;
  openJobs: number;
  totalApplications: number;
  jobsByCategory: { _id: string; count: number }[];
  applicationsByStatus: { _id: string; count: number }[];
  latestUsers: { id: string; name: string; email: string; role: Role; createdAt: string }[];
}

export type DashboardStats = PlatformStats;
