import { motion, useMotionValue, useTransform, animate, type PanInfo } from "framer-motion";
import { useEffect } from "react";
import { MapPin, Briefcase, IndianRupee, Sparkles, Flame } from "lucide-react";
import type { Job } from "../types";

const COMPETITION_STYLES: Record<string, string> = {
  LOW: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  MEDIUM: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  HIGH: "text-red-400 bg-red-500/10 border-red-500/30",
};

function formatSalary(min: number, max: number) {
  if (!min && !max) return "Not disclosed";
  const fmt = (n: number) => (n >= 100000 ? `${(n / 100000).toFixed(1)}L` : `${(n / 1000).toFixed(0)}K`);
  return `${fmt(min)} - ${fmt(max)}`;
}

export default function JobCard({
  job,
  matchScore,
  reasons,
  onSwipe,
  isTop,
  flyDirection,
}: {
  job: Job;
  matchScore?: number;
  reasons?: string[];
  onSwipe: (direction: "LEFT" | "RIGHT") => void;
  isTop: boolean;
  // Set by the Like/Skip buttons (as opposed to a drag gesture) so the
  // card flies off in the right direction instead of just fading out.
  flyDirection?: "LEFT" | "RIGHT" | null;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-12, 0, 12]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const skipOpacity = useTransform(x, [-120, -20], [1, 0]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > 120) onSwipe("RIGHT");
    else if (info.offset.x < -120) onSwipe("LEFT");
  }

  useEffect(() => {
    if (!isTop || !flyDirection) return;
    const target = flyDirection === "RIGHT" ? 520 : -520;
    const controls = animate(x, target, {
      duration: 0.32,
      ease: "easeOut",
      onComplete: () => onSwipe(flyDirection),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyDirection, isTop]);

  return (
    <motion.div
      className="absolute inset-0 select-none"
      style={isTop ? { x, rotate } : {}}
      drag={isTop && !flyDirection ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      whileTap={{ cursor: "grabbing" }}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="card-surface relative flex h-full w-full flex-col overflow-hidden rounded-3xl p-7 shadow-2xl">
        <div className="glow-blob -right-16 -top-24 h-56 w-56" />

        {isTop && (
          <>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute right-6 top-6 z-10 rotate-6 rounded-lg border-2 border-emerald-400 px-3 py-1 text-sm font-bold uppercase tracking-wider text-emerald-400"
            >
              Like
            </motion.div>
            <motion.div
              style={{ opacity: skipOpacity }}
              className="absolute left-6 top-6 z-10 -rotate-6 rounded-lg border-2 border-red-400 px-3 py-1 text-sm font-bold uppercase tracking-wider text-red-400"
            >
              Skip
            </motion.div>
          </>
        )}

        {typeof matchScore === "number" && (
          <div className="relative z-10 mb-4 flex items-center gap-1.5 self-start rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--color-accent-light)]">
            <Sparkles size={13} />
            {matchScore}% MATCH
          </div>
        )}

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-dim)] font-display text-lg font-bold text-[var(--color-accent-light)]">
            {job.company.logo_letter}
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-text-muted)]">{job.company.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{job.company.industry}</p>
          </div>
        </div>

        <h2 className="relative z-10 mt-5 font-display text-2xl font-bold leading-tight">{job.title}</h2>

        <div className="relative z-10 mt-3 flex flex-wrap gap-2 text-xs">
          <span className="chip flex items-center gap-1 rounded-full px-3 py-1">
            <MapPin size={12} /> {job.is_remote ? "Remote" : job.location}
          </span>
          <span className="chip flex items-center gap-1 rounded-full px-3 py-1">
            <Briefcase size={12} /> {job.job_type.replace("_", " ")}
          </span>
          <span className="chip flex items-center gap-1 rounded-full px-3 py-1">
            <IndianRupee size={12} /> {formatSalary(job.salary_min, job.salary_max)}
          </span>
          <span className={`flex items-center gap-1 rounded-full border px-3 py-1 ${COMPETITION_STYLES[job.competition_level]}`}>
            <Flame size={12} /> {job.competition_level} competition
          </span>
        </div>

        <p className="relative z-10 mt-4 line-clamp-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
          {job.description}
        </p>

        <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 6).map((s) => (
            <span key={s} className="rounded-md bg-[var(--color-surface-2)] px-2 py-1 text-[11px] text-[var(--color-text-muted)]">
              {s}
            </span>
          ))}
        </div>

        {reasons && reasons.length > 0 && (
          <div className="relative z-10 mt-auto space-y-1 border-t border-[var(--color-border)] pt-3">
            {reasons.slice(0, 2).map((r, i) => (
              <p key={i} className="flex items-center gap-1.5 text-xs text-[var(--color-accent-light)]">
                <Sparkles size={11} /> {r}
              </p>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
