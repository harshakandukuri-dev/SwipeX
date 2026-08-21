import { useEffect, useRef, useState } from "react";
import { Sparkles, CheckCircle2, XCircle, Save, ScanSearch, UploadCloud, ArrowRight } from "lucide-react";
import { listJobs } from "../../services/jobs";
import { listResumes, createResume, analyzeResume, uploadResume } from "../../services/resumes";
import Loading from "../../components/Loading";
import { useToast } from "../../context/ToastContext";
import type { Job, Resume, ATSAnalysis } from "../../types";

function scoreColor(score: number) {
  if (score >= 80) return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
  if (score >= 50) return "text-amber-400 border-amber-500/40 bg-amber-500/10";
  return "text-red-400 border-red-500/40 bg-red-500/10";
}

export default function ResumeAnalyzer() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | "">("");
  const [selectedResumeId, setSelectedResumeId] = useState<number | "">("");
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState<ATSAnalysis | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  useEffect(() => {
    Promise.all([listJobs(), listResumes()])
      .then(([j, r]) => {
        setJobs(j.data);
        setResumes(r.data);
        const primary = r.data.find((res) => res.is_primary) || r.data[0];
        if (primary) {
          setResumeText(primary.content);
          setSelectedResumeId(primary.id);
        }
        if (j.data.length) setSelectedJobId(j.data[0].id);
      })
      .catch(() => toast.error("Could not load jobs or saved resumes."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAnalyze() {
    if (!selectedJobId || !resumeText.trim()) return;
    setAnalyzing(true);
    setError("");
    setResult(null);
    try {
      const res = await analyzeResume(Number(selectedJobId), resumeText);
      setResult(res.data);
      toast.success(`Scored ${res.data.score}% against ${res.data.job_title}.`);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Could not analyze resume.";
      setError(msg);
      toast.error(msg);
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await createResume({ label: "My Resume", content: resumeText, is_primary: true });
      setResumes((prev) => [res.data, ...prev.map((r) => ({ ...r, is_primary: false }))]);
      setSelectedResumeId(res.data.id);
      toast.success("Saved as your primary resume.");
    } catch {
      toast.error("Could not save this resume. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleFile(file: File | undefined | null) {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "pdf" && ext !== "txt") {
      toast.error("Only PDF or TXT files are supported.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File is too large. Max size is 2MB.");
      return;
    }
    setUploading(true);
    try {
      const res = await uploadResume(file);
      setResumes((prev) => [res.data, ...prev]);
      setResumeText(res.data.content);
      setSelectedResumeId(res.data.id);
      toast.success(`Parsed "${res.data.label}" — ${res.data.content.split(/\s+/).length} words extracted.`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Could not parse this file.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleVersionSelect(id: number) {
    setSelectedResumeId(id);
    const r = resumes.find((res) => res.id === id);
    if (r) setResumeText(r.content);
  }

  if (loading) return <Loading label="Loading resume analyzer..." />;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-lg font-semibold">Resume Analyzer & ATS Score</h2>
          <p className="mb-4 text-sm text-[var(--color-text-muted)]">
            Drop a PDF or TXT resume, pick a job, and see exactly how an ATS parser would score the match.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`card-surface flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
              dragActive ? "border-[var(--color-accent)] bg-[var(--color-accent)]/5" : "border-[var(--color-border)]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <UploadCloud size={28} className="text-[var(--color-accent-light)]" />
            <p className="text-sm font-medium">{uploading ? "Parsing..." : "Select PDF or TXT file"}</p>
            <p className="text-xs text-[var(--color-text-muted)]">Max size 2MB · or drag and drop</p>
          </div>
        </div>

        <div className="card-surface space-y-4 rounded-2xl p-6">
          {resumes.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
                Select resume version
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => handleVersionSelect(Number(e.target.value))}
                className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                    {r.is_primary ? " (primary)" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
              Select vacant job
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(Number(e.target.value))}
              className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} at {j.company.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
              Direct resume text editor
            </label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={10}
              placeholder="Paste your resume content here, or upload a file above..."
              className="input-field w-full rounded-lg px-3 py-2.5 text-sm leading-relaxed"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex gap-2">
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !resumeText.trim()}
              className="btn-primary flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <ScanSearch size={16} /> {analyzing ? "Analyzing..." : "Upload & Analyze"}
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !resumeText.trim()}
              className="chip flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium disabled:opacity-60"
            >
              <Save size={16} /> {saving ? "Saving..." : "Save as primary"}
            </button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold">ATS Score Diagnostic</h2>
        <p className="mb-4 text-sm text-[var(--color-text-muted)]">
          Missing skills and improvement tips update the moment you re-analyze.
        </p>

        {!result ? (
          <div className="card-surface flex h-64 items-center justify-center rounded-2xl p-10 text-center text-[var(--color-text-muted)]">
            Run an analysis to see your ATS match score here.
          </div>
        ) : (
          <div className="card-surface space-y-5 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">{result.job_title}</p>
                <p className="font-display text-lg font-semibold">Candidate compatibility score</p>
              </div>
              <div className={`flex h-16 w-16 items-center justify-center rounded-full border-4 font-display text-lg font-bold ${scoreColor(result.score)}`}>
                {result.score}%
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                  <CheckCircle2 size={16} /> Matching tech keywords ({result.matched_skills.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.matched_skills.length === 0 && <span className="text-xs text-[var(--color-text-muted)]">None yet.</span>}
                  {result.matched_skills.map((s) => (
                    <span key={s} className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">{s}</span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-red-400">
                  <XCircle size={16} /> Missing requirements ({result.missing_skills.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.length === 0 && <span className="text-xs text-[var(--color-text-muted)]">None — great coverage!</span>}
                  {result.missing_skills.map((s) => (
                    <span key={s} className="rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-400">{s}</span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-light)]">
                <Sparkles size={16} /> AI improvement recommendations
              </p>
              <ul className="space-y-2">
                {result.suggestions.map((s, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 rounded-lg bg-[var(--color-accent)]/5 px-3 py-2.5 text-sm text-[var(--color-text-muted)]"
                  >
                    <ArrowRight size={14} className="mt-0.5 shrink-0 text-[var(--color-accent-light)]" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
