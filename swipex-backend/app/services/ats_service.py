"""
Lightweight, dependency-free ATS (Applicant Tracking System) resume scoring.

Real ATS systems mostly do keyword/skill matching between a resume and a job
description rather than deep semantic understanding, so this rule-based
approach mirrors that closely enough to be genuinely useful, and it needs no
external AI API or heavy NLP model to run locally.

Pipeline
--------
1. Normalize resume text into a set of tokens (lowercased words + bigrams,
   so "machine learning" is matched as a phrase, not just two loose words).
2. For each required job skill, check whether it appears in the resume
   (as a whole word/phrase, not a random substring).
3. Score = weighted mix of skill coverage + a small bonus for resume length
   and structure (so a 20-word resume can't accidentally "ace" a job).
4. Generate concrete, actionable suggestions for anything missing.
"""

import re

STOPWORDS = {
    "the", "and", "for", "with", "you", "your", "our", "are", "will", "have",
    "has", "that", "this", "from", "into", "who", "job", "role", "team",
    "work", "working", "years", "year", "experience", "a", "an", "of", "to",
    "in", "on", "as", "is", "be", "we", "or", "at",
}


def _tokenize(text: str) -> set[str]:
    words = re.findall(r"[a-zA-Z][a-zA-Z0-9+.#\-]*", (text or "").lower())
    words = [w for w in words if w not in STOPWORDS and len(w) > 1]
    unigrams = set(words)
    bigrams = {f"{words[i]} {words[i+1]}" for i in range(len(words) - 1)}
    return unigrams | bigrams


def _skill_present(skill: str, tokens: set[str], raw_text: str) -> bool:
    skill = skill.lower().strip()
    if skill in tokens:
        return True
    # Fall back to a whole-word/phrase regex search for multi-word skills
    # that didn't survive bigram tokenization (e.g. 3+ word skills).
    pattern = r"\b" + re.escape(skill) + r"\b"
    return bool(re.search(pattern, raw_text.lower()))


def analyze_resume_for_job(resume_text: str, job_skills: list[str], job_description: str = "") -> dict:
    resume_text = resume_text or ""
    tokens = _tokenize(resume_text)

    matched, missing = [], []
    for skill in job_skills:
        if _skill_present(skill, tokens, resume_text):
            matched.append(skill)
        else:
            missing.append(skill)

    total = len(job_skills) or 1
    skill_coverage = len(matched) / total

    # Small structural bonus: a resume with real substance (not a one-liner)
    # scores slightly higher, mirroring how real ATS parsers weight length.
    word_count = len(re.findall(r"\w+", resume_text))
    length_bonus = min(1.0, word_count / 150) * 0.10

    score = round(min(100, (skill_coverage * 0.90 + length_bonus) * 100))

    suggestions: list[str] = []
    if missing:
        suggestions.append(
            f"Add these missing skills to your resume if you have them: {', '.join(missing[:6])}."
        )
    if word_count < 80:
        suggestions.append("Your resume looks quite short — add more detail about your projects and responsibilities.")
    if score < 80:
        suggestions.append("Mirror the exact keywords from the job description/skills list so ATS parsers pick them up.")
        suggestions.append("Quantify achievements with numbers where possible (e.g. \"improved load time by 30%\").")
    if not suggestions:
        suggestions.append("Your resume is well aligned with this role's requirements.")

    return {
        "score": score,
        "matched_skills": matched,
        "missing_skills": missing,
        "keyword_matches": len(matched),
        "total_keywords": total,
        "suggestions": suggestions,
    }
