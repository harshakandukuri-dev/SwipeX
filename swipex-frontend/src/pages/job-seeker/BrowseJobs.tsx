import { useEffect, useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { X, Heart, RotateCcw } from "lucide-react";
import { getRecommendations, getSimilarJobs } from "../../services/jobs";
import { swipeJob } from "../../services/swipes";
import JobCard from "../../components/JobCard";
import Loading from "../../components/Loading";
import TasteProfile from "../../components/TasteProfile";
import SimilarJobsPanel from "../../components/SimilarJobsPanel";
import type { JobRecommendation } from "../../types";

export default function BrowseJobs() {
  const [queue, setQueue] = useState<JobRecommendation[]>([]);
  const [history, setHistory] = useState<JobRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [justLiked, setJustLiked] = useState<JobRecommendation | null>(null);
  const [similar, setSimilar] = useState<JobRecommendation[]>([]);
  // Set by the Like/Skip buttons so JobCard flies off in that direction;
  // cleared once the fly-off animation finishes and handleSwipe has run.
  const [flyDirection, setFlyDirection] = useState<"LEFT" | "RIGHT" | null>(null);

  const loadFeed = useCallback(() => {
    setLoading(true);
    getRecommendations(30)
      .then((res) => setQueue(res.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  async function handleSwipe(direction: "LEFT" | "RIGHT") {
    setFlyDirection(null);
    const [current, ...rest] = queue;
    if (!current) return;
    setQueue(rest);
    setHistory((h) => [current, ...h].slice(0, 10));
    try {
      await swipeJob(current.job.id, direction);
      if (direction === "RIGHT") {
        // Instant "you'll like this too" moment — don't wait for the
        // person to refresh the whole feed to see the effect of the like.
        setJustLiked(current);
        const res = await getSimilarJobs(current.job.id, 3);
        setSimilar(res.data);
      }
    } catch {
      // Already swiped or network hiccup — feed already advanced, safe to ignore.
    }
  }

  // Buttons only request a direction; JobCard's animation calls
  // handleSwipe itself once the card has actually flown off-screen, so
  // clicking Like/Skip looks identical to a real swipe gesture.
  function requestSwipe(direction: "LEFT" | "RIGHT") {
    if (flyDirection || !queue[0]) return;
    setFlyDirection(direction);
  }

  if (loading) return <Loading label="Curating jobs that match your taste..." />;

  const current = queue[0];
  const next = queue[1];

  return (
    <div className="mx-auto flex max-w-md flex-col items-center">
      <div className="mb-6 flex w-full items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold">Browse Jobs</h2>
          <p className="text-xs text-[var(--color-text-muted)]">{queue.length} jobs curated for you</p>
        </div>
      </div>

      {justLiked && similar.length > 0 && (
        <div className="w-full max-w-2xl">
          <SimilarJobsPanel
            anchorTitle={justLiked.job.title}
            items={similar}
            onDismiss={() => {
              setJustLiked(null);
              setSimilar([]);
            }}
          />
        </div>
      )}

      <div className="mb-6 w-full max-w-sm">
        <TasteProfile />
      </div>

      <div className="relative h-[520px] w-full">
        <AnimatePresence>
          {!current && (
            <div className="card-surface flex h-full w-full flex-col items-center justify-center gap-3 rounded-3xl p-10 text-center text-[var(--color-text-muted)]">
              <p className="font-display text-xl font-semibold text-[var(--color-text)]">You're all caught up!</p>
              <p className="text-sm">Check back later for new postings, or refresh your feed.</p>
              <button onClick={loadFeed} className="btn-primary mt-2 rounded-lg px-5 py-2 text-sm font-semibold">
                Refresh feed
              </button>
            </div>
          )}

          {next && (
            <div className="absolute inset-0 scale-[0.96] opacity-70">
              <JobCard job={next.job} matchScore={next.match_score} reasons={next.reasons} isTop={false} onSwipe={() => {}} />
            </div>
          )}

          {current && (
            <JobCard
              key={current.job.id}
              job={current.job}
              matchScore={current.match_score}
              reasons={current.reasons}
              isTop
              onSwipe={handleSwipe}
              flyDirection={flyDirection}
            />
          )}
        </AnimatePresence>
      </div>

      {current && (
        <div className="mt-8 flex items-center gap-6">
          <button
            onClick={() => requestSwipe("LEFT")}
            disabled={!!flyDirection}
            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-red-500/40 text-red-400 transition-transform hover:scale-105 disabled:opacity-40"
            aria-label="Skip"
          >
            <X size={26} />
          </button>
          <button
            onClick={() => {
              const last = history[0];
              if (!last || flyDirection) return;
              setHistory((h) => h.slice(1));
              setQueue((q) => [last, ...q]);
            }}
            disabled={history.length === 0 || !!flyDirection}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] transition-transform hover:scale-105 disabled:opacity-30"
            aria-label="Undo"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={() => requestSwipe("RIGHT")}
            disabled={!!flyDirection}
            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-500/40 text-emerald-400 transition-transform hover:scale-105 disabled:opacity-40"
            aria-label="Like"
          >
            <Heart size={24} />
          </button>
        </div>
      )}
    </div>
  );
}
