"""
Seeds the SwipeX database with demo companies, recruiters, and jobs so the
app has real content the first time you run it.

Usage:  python seed.py
"""
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app import models  # noqa
from app.models.user import User, RoleEnum
from app.models.company import Company
from app.models.job import Job, JobType, ExperienceLevel
from app.core.security import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if db.query(User).count() == 0:
    # Keep this list identical to COMPANIES in swipex-demo.jsx so the seeded
    # backend and the standalone demo show the same companies.
    demo_companies = [
        # key,   name,                        description,                                                    industry,                   location,          is_startup
        ("c1", "Neural Labs", "AI-first product studio building ML-powered tools.", "Artificial Intelligence", "Chennai", True),
        ("c2", "Springboard Retail Tech", "Retail analytics platform used by 500+ stores.", "Retail Tech", "Bengaluru", True),
        ("c3", "Orion Cloud Systems", "Enterprise cloud infrastructure and DevOps.", "Cloud / Infra", "Hyderabad", False),
        ("c4", "Fintrust Bank", "Digital-first banking for young professionals.", "Fintech", "Mumbai", False),
        ("c5", "Pixelloop Studio", "Design and animation studio for indie games.", "Gaming", "Pune", True),
        ("c6", "SwipeX Technologies", "The company building SwipeX itself — swipe-based hiring.", "HR Tech", "San Francisco", True),
        ("c7", "SecureOps Labs", "Threat detection and incident response for enterprises.", "Cybersecurity", "Remote", False),
        ("c8", "DeepMinded AI", "Applied research lab productizing large language models.", "Artificial Intelligence", "Bengaluru", False),
        ("c9", "Appflow Studios", "Consumer app studio shipping a new product every quarter.", "Consumer Apps", "Delhi", True),
    ]

    # Keep this list identical to JOB_CATALOG in swipex-demo.jsx (same
    # titles, companies, skills, type, experience, salary band and remote
    # flag) so the two mock datasets stay in sync.
    job_catalog = [
        # title,                                  company, skills,                                                                              type,               exp,                       salary_min, salary_max, remote
        ("Full Stack Engineer (React/FastAPI)", "c6", ["react", "fastapi", "python", "javascript", "tailwind", "postgresql", "git"], JobType.FULL_TIME, ExperienceLevel.MID, 1200000, 1500000, True),
        ("Frontend Developer", "c9", ["react", "javascript", "css", "html", "figma"], JobType.FULL_TIME, ExperienceLevel.FRESHER, 700000, 950000, False),
        ("Backend API Developer", "c3", ["python", "fastapi", "postgresql", "docker", "rest apis"], JobType.FULL_TIME, ExperienceLevel.MID, 1400000, 1750000, False),
        ("Machine Learning Engineer", "c8", ["python", "pytorch", "ml", "docker", "sql"], JobType.FULL_TIME, ExperienceLevel.SENIOR, 1600000, 2100000, False),
        ("AI Product Analyst", "c1", ["python", "sql", "product analytics", "ml"], JobType.FULL_TIME, ExperienceLevel.MID, 900000, 1200000, True),
        ("DevOps & Cloud Engineer", "c7", ["aws", "docker", "kubernetes", "terraform", "linux"], JobType.FULL_TIME, ExperienceLevel.SENIOR, 1300000, 1900000, True),
        ("Junior Frontend Developer", "c9", ["react", "javascript", "html", "css"], JobType.FULL_TIME, ExperienceLevel.FRESHER, 750000, 950000, False),
        ("Cloud Infrastructure Engineer", "c3", ["aws", "kubernetes", "terraform", "linux", "python"], JobType.FULL_TIME, ExperienceLevel.MID, 1300000, 1600000, False),
        ("React Native Developer", "c9", ["react", "javascript", "typescript", "mobile"], JobType.PART_TIME, ExperienceLevel.MID, 1100000, 1400000, True),
        ("Data Analyst", "c2", ["sql", "excel", "python", "product analytics"], JobType.FULL_TIME, ExperienceLevel.FRESHER, 500000, 700000, False),
        ("Security Engineer", "c7", ["linux", "networking", "python", "security"], JobType.FULL_TIME, ExperienceLevel.MID, 1400000, 1800000, True),
        ("Game Designer", "c5", ["unity", "c#", "game design"], JobType.FULL_TIME, ExperienceLevel.MID, 600000, 950000, False),
        ("UI/UX Designer", "c9", ["figma", "design systems", "prototyping", "css"], JobType.FULL_TIME, ExperienceLevel.FRESHER, 550000, 800000, True),
        ("Risk & Compliance Analyst", "c4", ["excel", "risk analysis", "sql"], JobType.FULL_TIME, ExperienceLevel.MID, 800000, 1100000, False),
        ("Backend Developer (Django)", "c4", ["python", "django", "postgresql", "rest apis"], JobType.FULL_TIME, ExperienceLevel.MID, 1000000, 1350000, False),
        ("Platform Engineer", "c6", ["python", "fastapi", "docker", "postgresql", "aws"], JobType.FULL_TIME, ExperienceLevel.SENIOR, 1800000, 2300000, True),
        ("Growth Product Manager", "c2", ["product analytics", "sql", "figma"], JobType.FULL_TIME, ExperienceLevel.SENIOR, 2000000, 2600000, False),
        ("QA / Test Engineer", "c1", ["selenium", "sql", "python", "testing"], JobType.FULL_TIME, ExperienceLevel.FRESHER, 450000, 650000, False),
    ]

    companies = {}
    for i, (key, name, desc, industry, loc, is_startup) in enumerate(demo_companies):
        recruiter = User(
            username=f"recruiter{i+1}",
            email=f"recruiter{i+1}@swipex.dev",
            hashed_password=hash_password("password123"),
            full_name=f"{name} HR",
            role=RoleEnum.recruiter,
        )
        db.add(recruiter)
        db.flush()
        company = Company(
            owner_id=recruiter.id, name=name, description=desc, industry=industry,
            location=loc, is_startup=is_startup, logo_letter=name[0],
        )
        db.add(company)
        db.flush()
        companies[key] = (recruiter, company)

    for title, company_key, skills, jtype, exp, smin, smax, remote in job_catalog:
        recruiter, company = companies[company_key]
        db.add(Job(
            company_id=company.id, recruiter_id=recruiter.id, title=title,
            description=(
                f"We're looking for a {title} to join {company.name}. "
                "You'll work closely with a small, fast-moving team on real "
                "product problems — no busywork, no bureaucracy."
            ),
            location=company.location, job_type=jtype, experience_level=exp,
            skills=skills, salary_min=smin, salary_max=smax, is_remote=remote,
        ))

    # Demo job seeker + admin so you can log in immediately.
    from app.models.profile import Profile

    seeker = User(
        username="testt", email="testt@swipex.dev",
        hashed_password=hash_password("password123"),
        full_name="Test Seeker", role=RoleEnum.job_seeker,
    )
    db.add(seeker)
    db.flush()
    db.add(Profile(
        user_id=seeker.id, display_name=seeker.full_name,
        location="Chennai", experience_level="FRESHER",
        skills=["python", "sql", "react"],
    ))

    db.add(User(
        username="admin", email="admin@swipex.dev",
        hashed_password=hash_password("password123"),
        full_name="Platform Admin", role=RoleEnum.admin,
    ))

    db.commit()
    print("Seeded demo data.")
    print("Job seeker login  -> username: testt      password: password123")
    print("Recruiter login   -> username: recruiter1  password: password123")
    print("Admin login       -> username: admin       password: password123")
else:
    print("Database already has users; skipping seed.")

db.close()
