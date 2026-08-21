import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../../services/api";
import Loading from "../../components/Loading";
import type { Role } from "../../types";

interface AdminUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: Role;
}

const ROLE_STYLES: Record<string, string> = {
  job_seeker: "text-[var(--color-accent-light)] bg-[var(--color-accent)]/10",
  recruiter: "text-amber-400 bg-amber-500/10",
  admin: "text-fuchsia-400 bg-fuchsia-500/10",
};

export default function Users() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  function refresh() {
    setLoading(true);
    api.get<AdminUser[]>("/admin/users").then((res) => setUsers(res.data)).finally(() => setLoading(false));
  }

  useEffect(refresh, []);

  async function handleDelete(id: number) {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    await api.delete(`/admin/users/${id}`);
    refresh();
  }

  if (loading) return <Loading label="Loading users..." />;

  return (
    <div>
      <h2 className="mb-6 font-display text-lg font-semibold">Manage Users</h2>
      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-2)] text-left text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Username</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
                <td className="px-5 py-4">{u.full_name || "—"}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{u.username}</td>
                <td className="px-5 py-4 text-[var(--color-text-muted)]">{u.email}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ROLE_STYLES[u.role]}`}>{u.role}</span>
                </td>
                <td className="px-5 py-4 text-right">
                  {u.role !== "admin" && (
                    <button onClick={() => handleDelete(u.id)} className="rounded-lg bg-[var(--color-surface-2)] p-2 text-red-400 hover:bg-red-500/10">
                      <Trash2 size={15} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
