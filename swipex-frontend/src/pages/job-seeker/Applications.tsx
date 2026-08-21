import { useEffect, useState } from "react";
import { MapPin, Briefcase } from "lucide-react";
import { myApplications } from "../../services/applications";
import Loading from "../../components/Loading";
import type { Application } from "../../types";

const STATUS_STYLES: Record<string, string> = {
  APPLIED: "text-[var(--color-accent-light)] bg-[var(--color-accent)]/10 border-[var(--color-accent)]/30",
  SHORTLISTED: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  INTERVIEW: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  REJECTED: "text-red-400 bg-red-500/10 border-red-500/30",
  HIRED: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/30",
};

export default function Applications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    myApplications().then((res) => setApps(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading your applications..." />;

  return (
    <div>
      <h2 className="font-display text-lg font-semibold">My Applications</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">
        Every job you've swiped right on shows up here, with its live status.
      </p>

      {apps.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center text-[var(--color-text-muted)]">
          You haven't applied to anything yet — swipe right on a job you like to apply.
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <div key={a.id} className="card-surface flex items-center justify-between rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-dim)] font-display font-bold text-[var(--color-accent-light)]">
                  {a.job.company.logo_letter}
                </div>
                <div>
                  <p className="font-display font-semibold">{a.job.title}</p>
                  <p className="flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
                    <span>{a.job.company.name}</span>
                    <span className="flex items-center gap-1"><MapPin size={11} /> {a.job.is_remote ? "Remote" : a.job.location}</span>
                    <span className="flex items-center gap-1"><Briefcase size={11} /> {a.job.job_type.replace("_", " ")}</span>
                  </p>
                </div>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[a.status]}`}>
                {a.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
