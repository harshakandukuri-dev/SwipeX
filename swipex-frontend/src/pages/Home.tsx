import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Target } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      <div className="glow-blob -right-40 -top-40 h-[520px] w-[520px]" />
      <div className="glow-blob -bottom-52 -left-40 h-[420px] w-[420px] opacity-30" />

      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2 font-display text-xl font-bold">
          <Zap className="text-[var(--color-accent-light)]" size={22} />
          SwipeX
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
            Log in
          </Link>
          <Link to="/register" className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold">
            Get started
          </Link>
        </div>
      </nav>

      <main className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 px-8 py-20 lg:grid-cols-2 lg:py-28">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent-light)]">
            The next era of work
          </p>
          <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight lg:text-6xl">
            Don't search
            <br />
            for the future.
            <br />
            <span className="text-[var(--color-accent-light)]">Swipe into it.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-[var(--color-text-muted)]">
            Intelligent matches. Real opportunities. A career experience designed
            around you — and a feed that learns from every swipe.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <Link to="/register" className="btn-primary flex items-center gap-2 rounded-xl px-6 py-3 font-semibold">
              Create your account <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="rounded-xl border border-[var(--color-border)] px-6 py-3 font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
              I already have one
            </Link>
          </div>

          <div className="mt-12 flex gap-8 text-sm text-[var(--color-text-muted)]">
            <div className="flex items-center gap-2"><Target size={16} className="text-[var(--color-accent-light)]" /> Preference-learning feed</div>
            <div className="flex items-center gap-2"><Sparkles size={16} className="text-[var(--color-accent-light)]" /> Real-time match scoring</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: -4 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative mx-auto w-full max-w-sm"
        >
          <div className="card-surface absolute inset-0 translate-x-4 translate-y-4 rotate-3 rounded-3xl opacity-40" />
          <div className="card-surface relative rounded-3xl p-7 shadow-2xl">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--color-accent-light)]">
              <Sparkles size={13} /> 94% MATCH
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-dim)] font-display text-lg font-bold text-[var(--color-accent-light)]">
                N
              </div>
              <p className="text-sm text-[var(--color-text-muted)]">Neural Labs</p>
            </div>
            <h3 className="mt-5 font-display text-2xl font-bold">AI Product Analyst</h3>
            <div className="mt-4 flex gap-2 text-xs">
              <span className="chip rounded-full px-3 py-1">Hybrid</span>
              <span className="chip rounded-full px-3 py-1">Chennai</span>
              <span className="chip rounded-full px-3 py-1">Full-time</span>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
