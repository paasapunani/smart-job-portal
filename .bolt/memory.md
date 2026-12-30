# Project memory

## Product intent & audience

- Project: **CareerConnect** — a job-board platform connecting job seekers and recruiters, with admin oversight.
- Three user roles: **seeker** (browse/apply/track applications), **recruiter** (create/manage postings, shortlist/reject/hire applicants), **admin** (platform stats, user restrict/restore, job moderation).
- Built as a full-stack monorepo: React frontend + Node.js/Express backend (`backend/`), production-deployable (Vercel frontend, Render backend).
- Goal is production-worthy, fully featured, non-templated UI (per `.bolt/prompt` instructions).

## Brand personality & voice

- Professional, trustworthy career-platform tone; clean and confident rather than playful.

## Visual design & UX direction

- Theme: **navy-and-white** palette.
- Typography: **Inter** for body, **Sora** for display/headings.
- Responsive layout with subtle animations.
- Key pages: homepage (hero search, featured jobs, categories, "how it works"), job browsing with keyword/location/work-type/category filters, job detail + apply flow, seeker dashboard (application status), recruiter dashboard (posting CRUD + applicant pipeline), admin dashboard (stats, user management, moderation).
- Stack conventions: Vite + React, JSX, Tailwind, lucide-react icons, `@/` path alias to `src/`.

## Decisions, constraints & rationale

- Backend: Express REST API + MongoDB Atlas via Mongoose; JWT sessions with bcrypt-hashed passwords; centralized error handling; input validation on all writes; role-based access control; recruiter ownership checks on postings; `/api/health` endpoint reporting DB status.
- Seeding via CLI script with user-supplied credentials — no secrets hardcoded in source.
- Env-driven config: frontend `VITE_API_URL`; backend `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`. Demo preview mode (sample data) is clearly labeled and activates automatically when Atlas is unreachable (e.g., in browser preview); deploying with env vars switches to the real DB without code changes.
- Deployment configs: `render.yaml` (health-check ready) and `vercel.json`; `.env.example` files for both sides; README covers setup, seeding, API reference, deployment.
- Quality gates passed: production build, typecheck, lint, and live backend smoke test all clean.
- Keep auth requirements and secrets in env vars / secure storage only — never commit or store actual credential values.

## Open questions & assumptions

- Assumed the demo-preview credentials pattern is acceptable as a temporary affordance; confirm whether the user wants demo mode removed or kept post-deployment.
- No custom domain, analytics, or email/notification service discussed yet (e.g., application confirmation emails).
- User has not yet confirmed deployment targets beyond Vercel/Render defaults or provided real env values.