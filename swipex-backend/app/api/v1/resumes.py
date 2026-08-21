import io

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.resume import Resume
from app.models.profile import Profile
from app.models.job import Job
from app.schemas.resume import ResumeCreate, ResumeOut, ATSAnalysisRequest, ATSAnalysisOut
from app.api.v1.deps import require_role
from app.services.ats_service import analyze_resume_for_job

router = APIRouter(prefix="/resumes", tags=["resumes"])

MAX_UPLOAD_BYTES = 2 * 1024 * 1024  # 2MB, matches the frontend dropzone copy


def _parse_pdf(raw: bytes) -> str:
    try:
        from pypdf import PdfReader
    except ImportError:
        raise HTTPException(status_code=500, detail="PDF parsing is unavailable on the server (pypdf not installed).")
    try:
        reader = PdfReader(io.BytesIO(raw))
        text = "\n".join((page.extract_text() or "") for page in reader.pages)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not parse this PDF. Try another file or paste the text directly.")
    if not text.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in this PDF (it may be a scanned image).")
    return text.strip()


def _next_version_label(db: Session, user_id: int, base_name: str) -> str:
    """Mirrors versioned filenames like 'resume.pdf (v3)' when the same file is re-uploaded."""
    existing = db.query(Resume).filter(Resume.user_id == user_id, Resume.label.like(f"{base_name}%")).count()
    return f"{base_name} (v{existing + 1})" if existing else base_name


@router.post("/upload", response_model=ResumeOut, status_code=201)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    filename = file.filename or "resume"
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ("pdf", "txt"):
        raise HTTPException(status_code=400, detail="Only PDF or TXT files are supported.")

    raw = await file.read()
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File is too large. Max size is 2MB.")
    if not raw:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    if ext == "pdf":
        content = _parse_pdf(raw)
    else:
        try:
            content = raw.decode("utf-8", errors="ignore").strip()
        except Exception:
            raise HTTPException(status_code=400, detail="Could not read this text file as UTF-8.")
        if not content:
            raise HTTPException(status_code=400, detail="The uploaded text file has no readable content.")

    label = _next_version_label(db, user.id, filename)
    resume = Resume(user_id=user.id, label=label, content=content, is_primary=False)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.get("", response_model=list[ResumeOut])
def list_my_resumes(db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.job_seeker))):
    return db.query(Resume).filter(Resume.user_id == user.id).order_by(Resume.created_at.desc()).all()


@router.post("", response_model=ResumeOut, status_code=201)
def create_resume(
    payload: ResumeCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    if payload.is_primary:
        db.query(Resume).filter(Resume.user_id == user.id).update({"is_primary": False})
    resume = Resume(user_id=user.id, label=payload.label, content=payload.content, is_primary=payload.is_primary)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.delete("/{resume_id}", status_code=204)
def delete_resume(resume_id: int, db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.job_seeker))):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    db.delete(resume)
    db.commit()


@router.post("/analyze", response_model=ATSAnalysisOut)
def analyze(
    payload: ATSAnalysisRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    job = db.query(Job).filter(Job.id == payload.job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    resume_text = payload.resume_text
    if not resume_text:
        primary = db.query(Resume).filter(Resume.user_id == user.id, Resume.is_primary.is_(True)).first()
        if primary:
            resume_text = primary.content
        else:
            profile = db.query(Profile).filter(Profile.user_id == user.id).first()
            resume_text = profile.resume_text if profile else ""

    if not resume_text or not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No resume text available. Paste your resume or save one under Resumes first.",
        )

    result = analyze_resume_for_job(resume_text, job.skills, job.description)
    return ATSAnalysisOut(job_id=job.id, job_title=job.title, **result)
