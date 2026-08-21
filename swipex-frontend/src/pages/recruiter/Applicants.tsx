import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { allMyApplicants, applicantsForJob, updateApplicationStatus } from "../../services/applications";
import Loading from "../../components/Loading";
import type { Applicant } from "../../types";

const STATUSES: Applicant["status"][] = ["APPLIED", "SHORTLISTED", "INTERVIEW", "REJECTED", "HIRED"];

const STATUS_STYLES: Record<string, string> = {
  APPLIED: "text-[var(--color-accent-light)] bg-[var(--color-accent)]/10",
  SHORTLISTED: "text-emerald-400 bg-emerald-500/10",
  INTERVIEW: "text-amber-400 bg-amber-500/10",
  REJECTED: "text-red-400 bg-red-500/10",
  HIRED: "text-fuchsia-400 bg-fuchsia-500/10",
};

export default function Applicants() {
  const { jobId } = useParams();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);

  function refresh() {
    setLoading(true);
    const req = jobId ? applicantsForJob(Number(jobId)) : allMyApplicants();
    req.then((res) => setApplicants(res.data)).finally(() => setLoading(false));
  }

  useEffect(refresh, [jobId]);

  async function handleStatusChange(id: number, status: Applicant["status"]) {
    await updateApplicationStatus(id, status);
    refresh();
  }

  if (loading) return <Loading label="Loading applicants..." />;

  return (
    <div>
      <h2 className="font-display text-lg font-semibold">{jobId ? "Applicants for this role" : "All Applicants"}</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">Move candidates through your hiring pipeline.</p>

      {applicants.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center text-[var(--color-text-muted)]">
          No applicants yet.
        </div>
      ) : (
        <div className="space-y-3">
          {applicants.map((a) => (
            <div key={a.id} className="card-surface flex items-center justify-between rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-accent-dim)] font-semibold text-[var(--color-accent-light)]">
                  {a.applicant.full_name?.[0]?.toUpperCase() || a.applicant.username[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">{a.applicant.full_name || a.applicant.username}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{a.applicant.email}</p>
                </div>
              </div>
              <select
                value={a.status}
                onChange={(e) => handleStatusChange(a.id, e.target.value as Applicant["status"])}
                className={`rounded-full border-none px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[a.status]}`}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-[var(--color-surface)] text-[var(--color-text)]">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
