# Swipe Right on Your Next Job: Building SwipeX, an Intelligent Job Discovery Platform

Job hunting has always felt like a chore. You open a job board, scroll through page after page of listings that mostly don't fit, and by the time you find something worth applying to, you've lost the energy to write a good cover letter. I wanted to see if the job search could feel less like homework and more like something you'd actually enjoy doing for ten minutes a day. That idea became **SwipeX**.

## The Core Idea

SwipeX takes the swipe interaction most people already know from dating and social apps and applies it to job discovery. Swipe right on a job you like, and it counts as an application. Swipe left, and it's out of your feed. That's the whole interaction — no forms, no filters to configure before you can even start browsing.

What makes it more than a novelty is what happens behind each swipe: the feed doesn't just record your choice, it learns from it.

## How the Recommendation Engine Works

Under the hood, every job seeker has a set of preference weights tied to attributes like skills, location, job type, experience level, and company. These start out based on your profile — so even a brand-new user with zero swipe history gets a reasonable first feed, scored against the skills and location they entered when signing up. That's the cold-start case handled without needing any external data.

From there, every swipe adjusts the weights:

- A **right swipe** reinforces the attributes tied to that job. Keep liking backend roles that mention Python and remote work, and those signals get stronger in your feed.
- A **left swipe** softly penalizes the same attributes, so the system gradually stops showing you things you've already indicated you don't want.

Every time you request your recommendation feed, every job you haven't swiped on yet gets re-scored against your latest weights. There's no batch job, no overnight retraining — it adapts turn by turn, in real time, as you swipe.

The part I'm most pleased with is that this entire engine is self-contained. No calls to an external AI API, no per-request billing, no dependency on a third-party model staying available. It's a content-based recommender built with plain preference-weight logic, which keeps it fast, predictable, and easy to reason about.

## Beyond the Swipe: Resume Analysis and ATS Scoring

Getting a job isn't just about finding the listing — it's about getting past the resume screen. So SwipeX includes a Resume Analyzer that gives job seekers an ATS-style match score against a specific job.

You paste in your resume, pick a job, and the system tokenizes your resume into words and phrases, checks which of the job's required skills actually show up, and returns a score from 0 to 100 along with concrete feedback: which skills are missing, and what you could add or rephrase to improve your match. Like the recommendation engine, this runs on rule-based keyword and skill matching rather than an external AI service — you can save a resume as your "primary" one so it's ready to go the next time you want to check a new listing.

## Three Portals, One Platform

SwipeX isn't just for job seekers. The same platform serves three distinct roles:

- **Job Seekers** browse and swipe on jobs, track their applications, explore companies and startups, and run resume checks.
- **Recruiters** get their own dashboard to post jobs, manage listings, review applicants, and see recruitment analytics.
- **Admins** oversee the platform — managing users, monitoring jobs and applications, and adjusting settings.

Each role has protected routes on the frontend, so nobody ends up in a portal that isn't theirs.

## The Stack

On the backend, SwipeX runs on **FastAPI** with **SQLAlchemy** as the ORM, **SQLite** for local development, and JWT-based authentication with bcrypt password hashing. FastAPI's automatic interactive docs (`/docs`) made iterating on the API fast — every new endpoint was immediately testable without writing a separate client.

The frontend is **React 19** with **TypeScript**, built on **Vite**, styled with **Tailwind CSS v4**, animated with **Framer Motion** for the swipe interactions, and state-managed with **Redux Toolkit**.

Because the backend is built on SQLAlchemy models rather than raw SQLite-specific code, moving to PostgreSQL for production is mostly a connection-string change — the application logic doesn't need to be rewritten.

## What's Next

A few directions I'm considering for future iterations:

- Smarter, possibly semantic matching between resumes and job descriptions, rather than pure keyword overlap
- Real-time chat between recruiters and candidates once a mutual interest is established
- Resume file upload and parsing, instead of paste-only input
- A move to PostgreSQL and containerized deployment for production traffic

## Try It

SwipeX is live at **[swipex-frontend-theta.vercel.app](https://swipex-frontend-theta.vercel.app/)**, and the code is open on GitHub at **[github.com/Hullkkk/SwipeX](https://github.com/Hullkkk/SwipeX)**. If you want to explore without creating an account, the repo's README has demo logins for the job seeker, recruiter, and admin roles.

Job hunting doesn't have to feel like a second job. Sometimes all it takes is a swipe.
