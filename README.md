# CareerConnect - Smart Job Portal

A full-stack MERN job portal for software engineering portfolios. Job seekers search and apply to
openings, recruiters post jobs and manage candidates, and admins oversee the whole platform.

- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS + React Router
- **Backend:** Node.js + Express.js (REST API)
- **Database:** MongoDB Atlas via Mongoose
- **Auth:** JWT sessions, bcrypt password hashing, role-based authorization
- **Validation:** express-validator on every write endpoint, plus centralized error handling

## Project structure

```
backend/                Express API (deployed to Render)
  src/
    server.js           HTTP entrypoint
    app.js              Express app, CORS, /api/health, route mounting
    config/db.js        MongoDB connection
    models/             User, Job, Application (Mongoose schemas)
    middleware/         JWT auth + role checks, centralized error handler
    routes/             authRoutes, jobRoutes, applicationRoutes, userRoutes, statsRoutes
    utils/seed.js       Seeds admin + recruiters + sample jobs
src/                    React frontend (deployed to Vercel)
  pages/                Home, Jobs, Job detail, Login, Register, dashboards
  services/             REST API client + demo data fallback
  context/              Auth session context
```

## Environment variables

Backend (`backend/.env`, see `backend/.env.example`):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used to sign session tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated |
| `PORT` | Port for local development (Render sets its own) |

Frontend (`.env`, see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the API, e.g. `http://localhost:5000/api` |

> If `VITE_API_URL` is **not** set, the frontend runs in clearly-labelled **demo preview mode**
> with sample in-browser data so the UI can be explored without any backend. No real database
> is involved in that mode. No credentials are ever hardcoded.

## Run locally

**Backend:**

```bash
cd backend
npm install
cp .env.example .env        # fill in MONGODB_URI, JWT_SECRET, FRONTEND_URL
npm run dev                 # http://localhost:5000
```

**Frontend:**

```bash
npm install
cp .env.example .env        # set VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

**Seed sample data** (creates 1 admin, 2 recruiters, 8 job postings - credentials are never
hardcoded, you supply them):

```bash
cd backend
npm run seed -- --admin-email you@example.com --admin-password YourPassword123
```

## API endpoints

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/health` | Public - returns DB connection status |
| POST | `/api/auth/register` | Public (seeker/recruiter) |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| PUT | `/api/users/me` | Signed in |
| GET/POST | `/api/jobs`, `/api/jobs/featured`, `/api/jobs/:id` | Public |
| GET | `/api/jobs/mine` | Recruiter/Admin |
| POST/PUT/DELETE | `/api/jobs` | Owning recruiter or Admin |
| POST | `/api/applications` | Seeker |
| GET | `/api/applications/mine` | Seeker |
| GET | `/api/applications/job/:jobId` | Owning recruiter or Admin |
| PUT | `/api/applications/:id/status` | Owning recruiter or Admin |
| GET | `/api/users` | Admin |
| PUT | `/api/users/:id/status` | Admin |
| GET | `/api/stats/platform` | Admin |

## Deployment

### Backend on Render

1. Push the repository to GitHub.
2. In Render, create a **Web Service** from the repo with root directory `backend`.
   (Or use the included `render.yaml` blueprint.)
3. Set the environment variables: `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (your Vercel URL),
   and optionally run `npm run seed` once via the Render shell.
4. Render uses `npm start` and the health check path `/api/health`.

### Frontend on Vercel

1. Import the repository into Vercel (framework: Vite, auto-detected; `vercel.json` included).
2. Set the environment variable `VITE_API_URL` to your Render API URL, e.g.
   `https://careerconnect-api.onrender.com/api`.
3. Deploy, then make sure the backend's `FRONTEND_URL` includes your Vercel domain so CORS allows it.

### MongoDB Atlas

1. Create a free cluster, then a database named `careerconnect`.
2. Create a database user and add your Render outbound IPs (or `0.0.0.0/0` for a portfolio demo).
3. Use the connection string as `MONGODB_URI`.

## Security notes

- Passwords are hashed with bcrypt (cost 12) and never returned by the API (`select: false`).
- JWTs are verified on every protected route; restricted accounts are rejected at login and by
  middleware on every request.
- Role-based middleware (`restrictTo`) plus ownership checks keep recruiters inside their own
  postings and applications.
- All list/query inputs are validated and regex-escaped to prevent injection.
- Admin-only statistics and user management are guarded by `restrictTo('admin')`.
