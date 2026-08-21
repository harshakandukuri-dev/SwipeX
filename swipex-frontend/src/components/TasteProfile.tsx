import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { getTasteProfile, type TasteWeight } from "../services/profile";

/**
 * Makes the "AI is learning your taste" loop visible: pulls the seeker's
 * normalized skill/location weights (built server-side from every swipe)
 * and renders them as simple bars that grow as the person swipes right
 * on more of a given kind of job.
 */
export default function TasteProfile() {
  const [skills, setSkills] = useState<TasteWeight[]>([]);
  const [hasSignal, setHasSignal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTasteProfile()
      .then((res) => {
        setSkills(res.data.top_skills);
        setHasSignal(res.data.has_learned_signal);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="card-surface rounded-2xl p-4">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles size={15} className="text-[var(--color-accent-light)]" />
        <p className="text-sm font-semibold">How SwipeX is learning your taste</p>
      </div>

      {loading ? (
        <p className="text-xs text-[var(--color-text-muted)]">Loading your taste profile...</p>
      ) : !hasSignal ? (
        <p className="text-xs text-[var(--color-text-muted)]">
          Swipe right on a few jobs and your taste profile will build up here in real time.
        </p>
      ) : (
        <div className="space-y-2">
          {skills.map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="w-24 shrink-0 truncate text-xs font-medium capitalize text-[var(--color-text-muted)]">
                {s.label}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
                <div
                  className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-500"
                  style={{ width: `${Math.max(6, s.weight * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
