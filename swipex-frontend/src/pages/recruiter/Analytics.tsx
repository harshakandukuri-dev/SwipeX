import { useEffect, useState } from "react";
import { Briefcase, Users, UserCheck, XCircle, Award, Calendar } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { recruiterAnalytics } from "../../services/analytics";
import Loading from "../../components/Loading";

const PIPELINE_COLORS = ["#6366f1", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444"];

export default function Analytics() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recruiterAnalytics().then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Crunching numbers..." />;

  const cards = [
    { icon: Briefcase, label: "Total Jobs Posted", value: stats.total_jobs_posted },
    { icon: Calendar, label: "Active Jobs", value: stats.active_jobs },
    { icon: XCircle, label: "Closed Jobs", value: stats.closed_jobs },
    { icon: Users, label: "Total Applicants", value: stats.total_applicants },
    { icon: UserCheck, label: "Shortlisted", value: stats.shortlisted },
    { icon: Award, label: "Hired", value: stats.hired },
  ];

  const pipeline = [
    { stage: "Applicants", count: stats.total_applicants },
    { stage: "Shortlisted", count: stats.shortlisted },
    { stage: "Interview", count: stats.interview },
    { stage: "Hired", count: stats.hired },
    { stage: "Rejected", count: stats.rejected },
  ];

  const jobsSplit = [
    { name: "Active", value: stats.active_jobs },
    { name: "Closed", value: stats.closed_jobs },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <h2 className="font-display text-lg font-semibold">Analytics</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">A live snapshot of your hiring pipeline.</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ icon: Icon, label, value }) => (
          <div key={label} className="card-surface rounded-2xl p-6">
            <Icon className="mb-3 text-[var(--color-accent-light)]" size={22} />
            <p className="font-display text-3xl font-bold">{value}</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card-surface rounded-2xl p-6 lg:col-span-2">
          <p className="mb-4 font-display text-sm font-semibold">Hiring pipeline funnel</p>
          {stats.total_applicants === 0 ? (
            <EmptyChart label="No applicants yet — post a job to start collecting data." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={pipeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="stage" tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {pipeline.map((_, i) => (
                    <Cell key={i} fill={PIPELINE_COLORS[i % PIPELINE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card-surface rounded-2xl p-6">
          <p className="mb-4 font-display text-sm font-semibold">Job status split</p>
          {jobsSplit.length === 0 ? (
            <EmptyChart label="No jobs posted yet." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={jobsSplit} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {jobsSplit.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? "#10b981" : "#6b7280"} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-[260px] items-center justify-center text-center text-sm text-[var(--color-text-muted)]">
      {label}
    </div>
  );
}
