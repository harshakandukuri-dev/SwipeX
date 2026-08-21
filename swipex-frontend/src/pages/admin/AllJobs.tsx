import { useEffect, useState } from "react";
import api from "../../services/api";
import Loading from "../../components/Loading";
import type { Job } from "../../types";

export default function AllJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Job[]>("/admin/jobs").then((res) => setJobs(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading all jobs..." />;

  return (
    <div>
      <h2 className="mb-6 font-display text-lg font-semibold">All Jobs on the Platform</h2>
      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-2)] text-left text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Company</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Applicants</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id} className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
                <td className="px-5 py-4">{j.title}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{j.company.name}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{j.is_remote ? "Remote" : j.location}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{j.applicant_count}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${j.is_active ? "bg-emerald-500/10 text-emerald-400" : "bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"}`}>
                    {j.is_active ? "Active" : "Closed"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
