import { useEffect, useState } from "react";
import { Heart, ThumbsDown, FileText, Send, Flame, Snowflake } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import { jobSeekerAnalytics } from "../../services/analytics";
import Loading from "../../components/Loading";

const STATUS_COLORS: Record<string, string> = {
  APPLIED: "#6366f1",
  SHORTLISTED: "#8b5cf6",
  INTERVIEW: "#f59e0b",
  REJECTED: "#ef4444",
  HIRED: "#10b981",
};

export default function JobSeekerAnalytics() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobSeekerAnalytics().then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Building your stats..." />;

  const cards = [
    { icon: Heart, label: "Jobs liked", value: stats.swipes_right },
    { icon: ThumbsDown, label: "Jobs skipped", value: stats.swipes_left },
    { icon: Send, label: "Applications sent", value: stats.applications_total },
    { icon: FileText, label: "Resumes saved", value: stats.resumes_saved },
    { icon: Flame, label: "Liked (high competition)", value: stats.liked_high_competition },
    { icon: Snowflake, label: "Liked (low competition)", value: stats.liked_low_competition },
  ];

  const statusData = Object.entries(stats.applications_by_status as Record<string, number>)
    .map(([status, count]) => ({ status, count: count as number }))
    .filter((d) => d.count > 0);

  const swipeSplit = [
    { name: "Liked", value: stats.swipes_right },
    { name: "Skipped", value: stats.swipes_left },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <h2 className="font-display text-lg font-semibold">My Analytics</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">
        How your swipes and applications are trending.
      </p>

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
          <p className="mb-4 font-display text-sm font-semibold">Applications by status</p>
          {statusData.length === 0 ? (
            <EmptyChart label="No applications yet — swipe right on a job to apply." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="status" tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} />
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
                  {statusData.map((d, i) => (
                    <Cell key={i} fill={STATUS_COLORS[d.status] || "#6366f1"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card-surface rounded-2xl p-6">
          <p className="mb-4 font-display text-sm font-semibold">Swipe activity</p>
          {swipeSplit.length === 0 ? (
            <EmptyChart label="Start swiping to see your stats." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={swipeSplit} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {swipeSplit.map((_, i) => (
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
