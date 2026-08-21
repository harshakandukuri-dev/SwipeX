import { useEffect, useState } from "react";
import { Users, Briefcase, FileText, UserCog } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import api from "../../services/api";
import Loading from "../../components/Loading";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/analytics/admin").then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading platform overview..." />;

  const cards = [
    { icon: Users, label: "Total Users", value: stats.total_users },
    { icon: UserCog, label: "Job Seekers", value: stats.job_seekers },
    { icon: Briefcase, label: "Recruiters", value: stats.recruiters },
    { icon: FileText, label: "Total Jobs", value: stats.total_jobs },
    { icon: FileText, label: "Total Applications", value: stats.total_applications },
  ];

  const userSplit = [
    { name: "Job Seekers", value: stats.job_seekers },
    { name: "Recruiters", value: stats.recruiters },
  ].filter((d) => d.value > 0);

  const activity = [
    { name: "Jobs", count: stats.total_jobs },
    { name: "Applications", count: stats.total_applications },
    { name: "Users", count: stats.total_users },
  ];

  return (
    <div>
      <h2 className="font-display text-lg font-semibold">Platform Overview</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">Monitor activity across the entire SwipeX platform.</p>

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
          <p className="mb-4 font-display text-sm font-semibold">Platform activity</p>
          {stats.total_users === 0 ? (
            <EmptyChart label="No activity yet." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={activity}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card-surface rounded-2xl p-6">
          <p className="mb-4 font-display text-sm font-semibold">User base split</p>
          {userSplit.length === 0 ? (
            <EmptyChart label="No users yet." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={userSplit} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {userSplit.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? "#6366f1" : "#f59e0b"} />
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
