import { Sparkles, X } from "lucide-react";
import type { JobRecommendation } from "../types";

/**
 * Shown right after the person swipes right / applies. This is the
 * "whenever you like a job, we immediately recommend more like it"
 * moment — a lightweight, dismissible panel rather than a full page
 * reload, so the feedback loop feels instant.
 */
export default function SimilarJobsPanel({
  anchorTitle,
  items,
  onDismiss,
}: {
  anchorTitle: string;
  items: JobRecommendation[];
  onDismiss: () => void;
}) {
  if (items.length === 0) return null;

  return (
    <div className="card-surface relative mb-6 rounded-2xl p-5">
      <button
        onClick={onDismiss}
        className="absolute right-4 top-4 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
      <div className="mb-3 flex items-center gap-2 pr-6">
        <Sparkles size={15} className="text-[var(--color-accent-light)]" />
        <p className="text-sm font-semibold">
          Because you liked <span className="text-[var(--color-accent-light)]">{anchorTitle}</span>, here's more like it
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => (
          <div key={r.job.id} className="rounded-xl border border-[var(--color-border)] p-3">
            <div className="flex items-center justify-between">
              <p className="truncate text-xs text-[var(--color-text-muted)]">{r.job.company.name}</p>
              <span className="rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-accent-light)]">
                {r.match_score}%
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold leading-tight">{r.job.title}</p>
            <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
              {r.job.is_remote ? "Remote" : r.job.location}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
