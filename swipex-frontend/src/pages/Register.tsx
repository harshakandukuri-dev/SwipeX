import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { User, Briefcase, ArrowRight, Zap } from "lucide-react";
import { register } from "../services/auth";
import { setCredentials } from "../store/authSlice";
import type { Role } from "../types";

const ROLES: { value: Role; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { value: "job_seeker", label: "Job Seeker", icon: User },
  { value: "recruiter", label: "Recruiter", icon: Briefcase },
];

export default function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [role, setRole] = useState<Role>("job_seeker");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await register({ username, email, password, full_name: fullName, role });
      dispatch(setCredentials({
        token: res.data.access_token,
        username: res.data.username,
        role: res.data.role,
        userId: res.data.user_id,
      }));
      navigate(`/${res.data.role.replace("_", "-")}/dashboard`);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--color-bg)] px-6 py-12 text-[var(--color-text)]">
      <div className="glow-blob -right-32 -top-32 h-[440px] w-[440px]" />

      <div className="card-surface relative z-10 w-full max-w-md rounded-3xl p-8 shadow-2xl">
        <Link to="/" className="mb-6 flex items-center gap-2 font-display text-xl font-bold">
          <Zap className="text-[var(--color-accent-light)]" size={22} /> SwipeX
        </Link>
        <h2 className="font-display text-2xl font-bold">Create your account</h2>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">Start swiping into better opportunities.</p>

        <p className="mt-6 mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">I am a</p>
        <div className="grid grid-cols-2 gap-2">
          {ROLES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                role === value
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-accent-light)]"
                  : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40"
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          <input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold disabled:opacity-60">
            {loading ? "Creating account..." : "Create account"} <ArrowRight size={16} />
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[var(--color-text-muted)]">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-[var(--color-accent-light)] hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
