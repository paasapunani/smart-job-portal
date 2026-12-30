require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');

// Seeds one admin, two recruiters and sample job postings.
// Credentials come from CLI args or env; nothing is hardcoded.
// Usage: node src/utils/seed.js --admin-email you@example.com --admin-password YourPassword123
const args = process.argv.slice(2);
const argValue = (flag) => {
  const i = args.indexOf(flag);
  return i !== -1 && args[i + 1] ? args[i + 1] : null;
};

const ADMIN_EMAIL = argValue('--admin-email') || process.env.SEED_ADMIN_EMAIL;
const ADMIN_PASSWORD = argValue('--admin-password') || process.env.SEED_ADMIN_PASSWORD;

const recruiters = [
  { name: 'Ava Chen', email: 'ava.chen@northwind.dev', companyName: 'Northwind Labs' },
  { name: 'Marcus Reed', email: 'marcus.reed@brightpath.io', companyName: 'Brightpath Analytics' },
];

const jobs = [
  {
    title: 'Senior Frontend Engineer',
    company: 'Northwind Labs',
    category: 'Frontend',
    location: 'San Francisco, CA',
    workType: 'Hybrid',
    experienceLevel: 'Senior',
    salaryMin: 140000,
    salaryMax: 180000,
    description:
      'Join the platform team building customer-facing dashboards used by thousands of teams. You will own the component library, drive performance work, and mentor two mid-level engineers.',
    requirements: ['5+ years with React', 'Deep CSS and accessibility knowledge', 'Experience with TypeScript', 'Strong eye for design systems'],
  },
  {
    title: 'Backend Engineer (Node.js)',
    company: 'Northwind Labs',
    category: 'Backend',
    location: 'Remote',
    workType: 'Remote',
    experienceLevel: 'Mid',
    salaryMin: 110000,
    salaryMax: 145000,
    description:
      'Design and scale the REST APIs behind our workflow automation product. Expect real ownership of schema design, caching strategy and observability.',
    requirements: ['Node.js and Express in production', 'MongoDB or PostgreSQL', 'Understanding of auth patterns', 'Comfortable with testing'],
  },
  {
    title: 'Full Stack Developer',
    company: 'Brightpath Analytics',
    category: 'Full Stack',
    location: 'Austin, TX',
    workType: 'Hybrid',
    experienceLevel: 'Mid',
    salaryMin: 105000,
    salaryMax: 135000,
    description:
      'Work across the stack on analytics features from data ingestion to polished UI. Small team, big surface area, direct line to customers.',
    requirements: ['React and Node.js', 'REST API design', 'Data modeling', 'Bias for shipping'],
  },
  {
    title: 'Data Engineer',
    company: 'Brightpath Analytics',
    category: 'Data & AI',
    location: 'Remote',
    workType: 'Remote',
    experienceLevel: 'Senior',
    salaryMin: 130000,
    salaryMax: 165000,
    description:
      'Build the pipelines that move billions of events per day into our warehouse. You will set standards for data quality and tooling.',
    requirements: ['Python', 'SQL mastery', 'Airflow or similar', 'Warehouse experience (BigQuery/Snowflake)'],
  },
  {
    title: 'Mobile Engineer (React Native)',
    company: 'Northwind Labs',
    category: 'Mobile',
    location: 'New York, NY',
    workType: 'Hybrid',
    experienceLevel: 'Mid',
    salaryMin: 115000,
    salaryMax: 150000,
    description: 'Own our React Native app used by 200k monthly users. Ship features weekly and keep the app fast and stable.',
    requirements: ['React Native', 'Native module experience', 'CI/CD for mobile', 'Product mindset'],
  },
  {
    title: 'Junior QA Analyst',
    company: 'Brightpath Analytics',
    category: 'QA & Testing',
    location: 'Remote',
    workType: 'Remote',
    experienceLevel: 'Entry',
    salaryMin: 65000,
    salaryMax: 80000,
    description: 'Break our software before customers do. Write test plans, run regression suites, and help automate what is repetitive.',
    requirements: ['Attention to detail', 'Basic SQL', 'Written communication', 'Eager to learn automation'],
  },
  {
    title: 'DevOps Engineer',
    company: 'Brightpath Analytics',
    category: 'DevOps & Cloud',
    location: 'Seattle, WA',
    workType: 'On-site',
    experienceLevel: 'Senior',
    salaryMin: 135000,
    salaryMax: 170000,
    description: 'Own our Kubernetes clusters, CI pipelines and cloud spend. You will have real authority to improve developer experience.',
    requirements: ['AWS', 'Kubernetes', 'Terraform', 'Security fundamentals'],
  },
  {
    title: 'Product Designer',
    company: 'Northwind Labs',
    category: 'Product & Design',
    location: 'Remote',
    workType: 'Remote',
    experienceLevel: 'Mid',
    salaryMin: 95000,
    salaryMax: 125000,
    description: 'Shape the end-to-end experience of our product alongside engineering. Strong systems thinking and craft expected.',
    requirements: ['Portfolio of shipped product', 'Figma', 'Prototyping', 'User research exposure'],
  },
];

const run = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is required to seed the database.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);

  await Job.deleteMany({});
  await User.deleteMany({ email: { $in: [ADMIN_EMAIL, ...recruiters.map((r) => r.email)].filter(Boolean) } });

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Provide admin credentials: --admin-email you@example.com --admin-password YourPassword123');
    process.exit(1);
  }

  const admin = await User.create({ name: 'Platform Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  console.log(`Created admin: ${admin.email}`);

  for (const recruiter of recruiters) {
    const existing = await User.findOne({ email: recruiter.email });
    if (!existing) {
      await User.create({ ...recruiter, password: 'Welcome123', role: 'recruiter' });
      console.log(`Created recruiter: ${recruiter.email} (temporary password Welcome123 - change it after first login)`);
    }
  }

  const recruiterDocs = await User.find({ role: 'recruiter' });
  const byCompany = Object.fromEntries(recruiterDocs.map((r) => [r.companyName, r._id]));
  await Job.insertMany(jobs.map((j) => ({ ...j, recruiter: byCompany[j.company] })));
  console.log(`Inserted ${jobs.length} job postings`);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
