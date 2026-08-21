import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Users, Trash2 } from "lucide-react";
import { getMyJobs, deleteJob, updateJob } from "../../services/jobs";
import Loading from "../../components/Loading";
import type { Job } from "../../types";

export default function MyJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  function refresh() {
    setLoading(true);
    getMyJobs().then((res) => setJobs(res.data)).finally(() => setLoading(false));
  }

  useEffect(refresh, []);

  async function toggleActive(job: Job) {
    await updateJob(job.id, { is_active: !job.is_active });
    refresh();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this job posting?")) return;
    await deleteJob(id);
    refresh();
  }

  if (loading) return <Loading label="Loading your jobs..." />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">My Jobs</h2>
        <Link to="/recruiter/post-job" className="btn-primary flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold">
          <Plus size={16} /> Post New Job
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-2)] text-left text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Applicants</th>
              <th className="px-5 py-3">Competition</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id} className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
                <td className="px-5 py-4 font-medium">{j.title}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{j.is_remote ? "Remote" : j.location}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{j.job_type.replace("_", " ")}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{j.applicant_count}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{j.competition_level}</td>
                <td className="px-5 py-4">
                  <button
                    onClick={() => toggleActive(j)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      j.is_active ? "bg-emerald-500/10 text-emerald-400" : "bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
                    }`}
                  >
                    {j.is_active ? "Active" : "Closed"}
                  </button>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <Link to={`/recruiter/jobs/${j.id}/applicants`} className="rounded-lg bg-[var(--color-surface-2)] p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
                      <Users size={15} />
                    </Link>
                    <button onClick={() => handleDelete(j.id)} className="rounded-lg bg-[var(--color-surface-2)] p-2 text-red-400 hover:bg-red-500/10">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {jobs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-[var(--color-text-muted)]">
                  No jobs posted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
