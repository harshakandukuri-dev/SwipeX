import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { myCompany, updateMyCompany } from "../../services/companies";
import Loading from "../../components/Loading";
import type { Company } from "../../types";

export default function CompanyProfile() {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    myCompany().then((res) => setCompany(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading company profile..." />;
  if (!company) return null;

  async function handleSave() {
    if (!company) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await updateMyCompany(company);
      setCompany(res.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-lg font-semibold">Company Profile</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">This is what job seekers see on your postings.</p>

      <div className="card-surface space-y-5 rounded-2xl p-6">
        <Field label="Company name">
          <input value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
        </Field>
        <Field label="Description">
          <textarea rows={3} value={company.description} onChange={(e) => setCompany({ ...company, description: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Industry">
            <input value={company.industry} onChange={(e) => setCompany({ ...company, industry: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          </Field>
          <Field label="Location">
            <input value={company.location} onChange={(e) => setCompany({ ...company, location: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
          </Field>
        </div>
        <Field label="Website">
          <input value={company.website} onChange={(e) => setCompany({ ...company, website: e.target.value })} className="input-field w-full rounded-lg px-3 py-2.5 text-sm" />
        </Field>
        <label className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <input type="checkbox" checked={company.is_startup} onChange={(e) => setCompany({ ...company, is_startup: e.target.checked })} />
          We're a startup
        </label>

        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60">
          <Save size={16} /> {saving ? "Saving..." : saved ? "Saved!" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">{label}</label>
      {children}
    </div>
  );
}
