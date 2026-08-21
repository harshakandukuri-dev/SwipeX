import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Heart, Search, TrendingUp } from "lucide-react";
import { getRecommendations } from "../../services/jobs";
import { myApplications } from "../../services/applications";
import Loading from "../../components/Loading";
import type { JobRecommendation, Application } from "../../types";

export default function Dashboard() {
  const [recs, setRecs] = useState<JobRecommendation[]>([]);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getRecommendations(6), myApplications()])
      .then(([r, a]) => {
        setRecs(r.data);
        setApps(a.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Building your feed..." />;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Heart} label="Applications sent" value={apps.length} />
        <StatCard
          icon={TrendingUp}
          label="Shortlisted"
          value={apps.filter((a) => a.status === "SHORTLISTED" || a.status === "INTERVIEW").length}
        />
        <StatCard icon={Sparkles} label="New matches for you" value={recs.length} />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recommended for you</h2>
          <Link to="/job-seeker/browse" className="flex items-center gap-1 text-sm font-medium text-[var(--color-accent-light)] hover:underline">
            <Search size={14} /> Browse all
          </Link>
        </div>
        {recs.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recs.map((r) => (
              <div key={r.job.id} className="card-surface rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent-dim)] text-sm font-bold text-[var(--color-accent-light)]">
                      {r.job.company.logo_letter}
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)]">{r.job.company.name}</p>
                  </div>
                  <span className="rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 px-2 py-0.5 text-xs font-semibold text-[var(--color-accent-light)]">
                    {r.match_score}%
                  </span>
                </div>
                <h3 className="mt-3 font-display font-semibold">{r.job.title}</h3>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {r.job.is_remote ? "Remote" : r.job.location} · {r.job.job_type.replace("_", " ")}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ size?: number }>; label: string; value: number }) {
  return (
    <div className="card-surface flex items-center gap-4 rounded-2xl p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent)]/10 text-[var(--color-accent-light)]">
        <Icon size={20} />
      </div>
      <div>
        <p className="font-display text-2xl font-bold">{value}</p>
        <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card-surface rounded-2xl p-10 text-center text-[var(--color-text-muted)]">
      <p>No recommendations yet — start swiping to teach SwipeX what you like.</p>
      <Link to="/job-seeker/browse" className="btn-primary mt-4 inline-block rounded-lg px-5 py-2 text-sm font-semibold">
        Browse jobs
      </Link>
    </div>
  );
}
