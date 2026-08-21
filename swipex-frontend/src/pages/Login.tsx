import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { User, Briefcase, ShieldCheck, ArrowRight, Zap } from "lucide-react";
import { login } from "../services/auth";
import { setCredentials } from "../store/authSlice";
import type { Role } from "../types";

const ROLES: { value: Role; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { value: "job_seeker", label: "Job Seeker", icon: User },
  { value: "recruiter", label: "Recruiter", icon: Briefcase },
  { value: "admin", label: "Admin", icon: ShieldCheck },
];

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [role, setRole] = useState<Role>("job_seeker");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await login(username, password, role);
      dispatch(setCredentials({
        token: res.data.access_token,
        username: res.data.username,
        role: res.data.role,
        userId: res.data.user_id,
      }));
      const dest = res.data.role.replace("_", "-");
      navigate(`/${dest}/dashboard`);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Login failed. Check your details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      <div className="glow-blob -right-32 -top-32 h-[440px] w-[440px]" />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-16 px-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <Link to="/" className="mb-10 flex items-center gap-2 font-display text-xl font-bold">
            <Zap className="text-[var(--color-accent-light)]" size={22} /> SwipeX
          </Link>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent-light)]">
            The next era of work
          </p>
          <h1 className="font-display text-5xl font-bold leading-[1.05]">
            Don't search
            <br />
            for the future.
            <br />
            <span className="text-[var(--color-accent-light)]">Swipe into it.</span>
          </h1>
          <p className="mt-6 max-w-sm text-[var(--color-text-muted)]">
            Intelligent matches. Real opportunities. A career experience designed around you.
          </p>
        </div>

        <div className="card-surface mx-auto w-full max-w-md rounded-3xl p-8 shadow-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent-light)]">01 / Sign in</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Welcome back.</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Your next opportunity is waiting.</p>

          <p className="mt-6 mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Who are you?</p>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition-colors ${
                  role === value
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-accent-light)]"
                    : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
                placeholder="e.g. testt"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Enter SwipeX"} <ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[var(--color-text-muted)]">
            New here?{" "}
            <Link to="/register" className="font-medium text-[var(--color-accent-light)] hover:underline">
              Create your account
            </Link>
          </p>
          <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">
            Demo: testt / recruiter1 / admin — password123
          </p>
        </div>
      </div>
    </div>
  );
}
