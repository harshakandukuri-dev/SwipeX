import { useEffect, useState } from "react";
import { MapPin, Rocket } from "lucide-react";
import { listCompanies } from "../../services/companies";
import Loading from "../../components/Loading";
import type { Company } from "../../types";

export default function Companies({ startupsOnly = false }: { startupsOnly?: boolean }) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listCompanies(startupsOnly).then((res) => setCompanies(res.data)).finally(() => setLoading(false));
  }, [startupsOnly]);

  if (loading) return <Loading label="Loading companies..." />;

  return (
    <div>
      <h2 className="font-display text-lg font-semibold">{startupsOnly ? "Startups" : "Companies"}</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">
        {startupsOnly ? "Early-stage teams actively hiring on SwipeX." : "Every company currently hiring on SwipeX."}
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {companies.map((c) => (
          <div key={c.id} className="card-surface rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-dim)] font-display font-bold text-[var(--color-accent-light)]">
                {c.logo_letter}
              </div>
              <div>
                <p className="font-display font-semibold">{c.name}</p>
                <p className="text-xs text-[var(--color-text-muted)]">{c.industry}</p>
              </div>
              {c.is_startup && (
                <span className="ml-auto flex items-center gap-1 rounded-full bg-[var(--color-accent)]/10 px-2 py-1 text-[10px] font-semibold text-[var(--color-accent-light)]">
                  <Rocket size={11} /> Startup
                </span>
              )}
            </div>
            <p className="mt-3 line-clamp-2 text-sm text-[var(--color-text-muted)]">{c.description}</p>
            <p className="mt-3 flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
              <MapPin size={12} /> {c.location || "Location not set"}
            </p>
          </div>
        ))}
        {companies.length === 0 && (
          <div className="card-surface col-span-full rounded-2xl p-10 text-center text-[var(--color-text-muted)]">
            No companies to show yet.
          </div>
        )}
      </div>
    </div>
  );
}
