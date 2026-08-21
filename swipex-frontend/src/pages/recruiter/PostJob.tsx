import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, X } from "lucide-react";
import { createJob } from "../../services/jobs";
import type { Job } from "../../types";

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState<{
    title: string;
    description: string;
    location: string;
    job_type: Job["job_type"];
    experience_level: Job["experience_level"];
    salary_min: number;
    salary_max: number;
    is_remote: boolean;
  }>({
    title: "",
    description: "",
    location: "",
    job_type: "FULL_TIME",
    experience_level: "FRESHER",
    salary_min: 0,
    salary_max: 0,
    is_remote: false,
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function addSkill() {
    const s = skillInput.trim().toLowerCase();
    if (!s || skills.includes(s)) return;
    setSkills([...skills, s]);
    setSkillInput("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createJob({ ...form, skills });
      navigate("/recruiter/jobs");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Could not post job.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-lg font-semibold">Post a New Job</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">
        This goes straight into job seekers' swipe feed, ranked by their own preferences.
      </p>

      <form onSubmit={handleSubmit} className="card-surface space-y-5 rounded-2xl p-6">
        <Field label="Job title">
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
        </Field>

        <Field label="Description">
          <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Location">
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          </Field>
          <Field label="Job type">
            <select value={form.job_type} onChange={(e) => setForm({ ...form, job_type: e.target.value as Job["job_type"] })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm">
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="REMOTE">Remote</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Field label="Experience level">
            <select value={form.experience_level} onChange={(e) => setForm({ ...form, experience_level: e.target.value as Job["experience_level"] })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm">
              <option value="FRESHER">Fresher</option>
              <option value="MID">Mid-level</option>
              <option value="SENIOR">Senior</option>
            </select>
          </Field>
          <Field label="Min salary">
            <input type="number" value={form.salary_min} onChange={(e) => setForm({ ...form, salary_min: Number(e.target.value) })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          </Field>
          <Field label="Max salary">
            <input type="number" value={form.salary_max} onChange={(e) => setForm({ ...form, salary_max: Number(e.target.value) })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <input type="checkbox" checked={form.is_remote} onChange={(e) => setForm({ ...form, is_remote: e.target.checked })} />
          This role is remote
        </label>

        <Field label="Required skills">
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span key={s} className="chip flex items-center gap-1 rounded-full px-3 py-1 text-xs">
                {s}
                <button type="button" onClick={() => setSkills(skills.filter((x) => x !== s))}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              placeholder="e.g. react, python..."
              className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
            />
            <button type="button" onClick={addSkill} className="btn-primary rounded-lg px-4 py-2.5 text-sm font-semibold">
              <Plus size={16} />
            </button>
          </div>
        </Field>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button type="submit" disabled={saving} className="btn-primary w-full rounded-lg py-3 text-sm font-semibold disabled:opacity-60">
          {saving ? "Posting..." : "Post Job"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">{label}</label>
      {children}
    </div>
  );
}
