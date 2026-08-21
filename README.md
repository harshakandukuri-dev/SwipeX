# SwipeX — Swipe-Based Intelligent Job Discovery Platform

A full-stack job discovery app: swipe right to like/apply, swipe left to skip,
and the recommendation feed **learns from every swipe** — no external AI API
required, it's a self-contained content-based recommender.

## Stack
- **Backend:** FastAPI + SQLAlchemy + SQLite (zero config, file-based DB)
- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 + Framer Motion + Redux Toolkit

## 1. Run the backend

```bash
cd swipex-backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python seed.py                  # creates swipex.db with demo companies, jobs & logins
uvicorn app.main:app --reload --port 8000
```

Backend runs at **http://localhost:8000** (API docs at `/docs`).

Demo logins created by `seed.py`:
| Role | Username | Password |
|---|---|---|
| Job Seeker | `testt` | `password123` |
| Recruiter | `recruiter1` (…through `recruiter5`) | `password123` |
| Admin | `admin` | `password123` |

## 2. Run the frontend

```bash
cd swipex-frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** and talks to the backend via
`VITE_API_URL` in `.env` (already set to `http://localhost:8000/api/v1`).

## How the recommendation engine works

See `swipex-backend/app/services/recommendation_service.py`. Every job seeker
has learned preference weights (skills, location, job type, experience,
company) stored on their profile. A right-swipe reinforces those weights for
every attribute of that job; a left-swipe softly penalizes them. Every call to
`GET /api/v1/jobs/recommendations` re-scores every not-yet-swiped job against
the freshest weights, so the feed adapts immediately, turn by turn — the more
you swipe, the sharper it gets. New users with no swipe history yet get scored
against the skills/experience/location on their profile instead (cold start).

## Project structure

```
swipex-backend/
  app/
    models/        SQLAlchemy models (User, Profile, Company, Job, Swipe, Application)
    schemas/        Pydantic request/response schemas
    api/v1/         Route handlers (auth, jobs, swipes, applications, companies, analytics, admin)
    services/       recommendation_service.py — the preference-learning engine
    core/           security (JWT + bcrypt), settings
  seed.py           Demo data generator

swipex-frontend/
  src/
    pages/
      job-seeker/   Dashboard, BrowseJobs (swipe UI), Applications, Companies, Startups, Profile
      recruiter/    Dashboard, MyJobs, PostJob, Applicants, CompanyProfile, Analytics
      admin/        Dashboard, Users, AllJobs, Settings
    components/     JobCard (swipeable), Sidebar, PortalLayout, ProtectedRoute
    services/       axios API clients
    store/          Redux auth state (persisted to localStorage)
```

## Resume Analyzer & ATS Scoring (new)

Job seekers can paste a resume, pick a job, and get an instant ATS-style
match score — see `swipex-backend/app/services/ats_service.py`. It's a
rule-based keyword/skill matcher (no external AI API needed): it tokenizes
the resume into words and phrases, checks which of the job's required
skills actually appear in it, and returns a 0-100 score plus concrete
missing-skill and improvement suggestions. Resumes can be saved as your
"primary" resume so it auto-fills next time. Available at
**Job Seeker -> Resume Analyzer** in the sidebar.

## Notes
- This is a local development setup (SQLite, no Docker needed). The original
  spec mentions Postgres/Docker/AWS for production — swap `DATABASE_URL` in
  `swipex-backend/.env` to a Postgres URL when you're ready to deploy, the
  SQLAlchemy models don't need to change.
- The AI resume/ATS-scoring module from the original spec isn't built yet —
  `app/models/ats.py` and `app/models/resume.py` are left as placeholders for
  that next milestone.
