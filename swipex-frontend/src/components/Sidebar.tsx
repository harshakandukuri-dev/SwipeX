import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  LayoutDashboard, Search, Heart, Building2, Rocket, User, LogOut,
  Briefcase, PlusCircle, Users, BarChart3, Settings, ShieldCheck, ScanSearch,
} from "lucide-react";
import { logout } from "../store/authSlice";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}

const NAV: Record<string, NavItem[]> = {
  job_seeker: [
    { to: "/job-seeker/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/job-seeker/browse", label: "Browse Jobs", icon: Search },
    { to: "/job-seeker/applications", label: "Applications", icon: Heart },
    { to: "/job-seeker/resume-analyzer", label: "Resume Analyzer", icon: ScanSearch },
    { to: "/job-seeker/analytics", label: "My Analytics", icon: BarChart3 },
    { to: "/job-seeker/companies", label: "Companies", icon: Building2 },
    { to: "/job-seeker/startups", label: "Startups", icon: Rocket },
    { to: "/job-seeker/profile", label: "Profile", icon: User },
  ],
  recruiter: [
    { to: "/recruiter/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/recruiter/jobs", label: "My Jobs", icon: Briefcase },
    { to: "/recruiter/post-job", label: "Post Job", icon: PlusCircle },
    { to: "/recruiter/applicants", label: "Applicants", icon: Users },
    { to: "/recruiter/company", label: "Company", icon: Building2 },
    { to: "/recruiter/analytics", label: "Analytics", icon: BarChart3 },
  ],
  admin: [
    { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/jobs", label: "All Jobs", icon: Briefcase },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ],
};

const PORTAL_LABEL: Record<string, string> = {
  job_seeker: "Job Seeker Portal",
  recruiter: "Recruiter Portal",
  admin: "Admin Console",
};

export default function Sidebar({ role, username }: { role: string; username?: string | null }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = NAV[role] || [];

  function handleLogout() {
    dispatch(logout());
    navigate("/login");
  }

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="flex items-center gap-2 px-6 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent)] text-white">
          <ShieldCheck size={18} />
        </div>
        <span className="font-display text-xl font-bold tracking-tight">SwipeX</span>
      </div>

      <p className="px-6 pb-4 text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
        {PORTAL_LABEL[role]}
      </p>

      <nav className="flex-1 space-y-1 px-3">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[var(--color-accent)] text-white"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[var(--color-border)] p-3">
        {username && (
          <div className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--color-text-muted)]">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-accent-dim)] text-xs font-semibold text-[var(--color-accent-light)]">
              {username[0]?.toUpperCase()}
            </div>
            <span className="truncate">{username}</span>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-2)] hover:text-red-400"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
