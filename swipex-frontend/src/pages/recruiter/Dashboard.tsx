import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Briefcase, Users, TrendingUp } from "lucide-react";
import { getMyJobs, deleteJob } from "../../services/jobs";
import { recruiterAnalytics } from "../../services/analytics";
import Loading from "../../components/Loading";
import type { Job } from "../../types";

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  function refresh() {
    setLoading(true);
    Promise.all([getMyJobs(), recruiterAnalytics()])
      .then(([j, s]) => {
        setJobs(j.data);
        setStats(s.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(refresh, []);

  async function handleDelete(id: number) {
    if (!confirm("Delete this job posting?")) return;
    await deleteJob(id);
    refresh();
  }

  if (loading) return <Loading label="Loading your dashboard..." />;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Briefcase} label="Jobs posted" value={stats?.total_jobs_posted ?? 0} />
        <StatCard icon={Users} label="Total applicants" value={stats?.total_applicants ?? 0} />
        <StatCard icon={TrendingUp} label="Shortlisted" value={stats?.shortlisted ?? 0} />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Recruiter Dashboard</h2>
        <Link to="/recruiter/post-job" className="btn-primary flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold">
          <Plus size={16} /> Post New Job
        </Link>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-muted)]">My Jobs</h3>
        {jobs.length === 0 ? (
          <div className="card-surface rounded-2xl p-10 text-center text-[var(--color-text-muted)]">
            You haven't posted any jobs yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {jobs.map((j) => (
              <div key={j.id} className="card-surface rounded-2xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display font-semibold">{j.title}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{j.company.name} · {j.location}</p>
                  </div>
                  <span className="rounded-full bg-[var(--color-accent)]/10 px-2 py-1 text-[10px] font-semibold text-[var(--color-accent-light)]">
                    {j.job_type.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[var(--color-text-muted)]">Experience: {j.experience_level} · {j.applicant_count} applicants</p>
                <div className="mt-4 flex gap-2">
                  <Link to={`/recruiter/jobs/${j.id}/applicants`} className="chip rounded-lg px-3 py-1.5 text-xs font-medium">
                    View Applicants
                  </Link>
                  <button onClick={() => handleDelete(j.id)} className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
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
