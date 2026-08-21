import { useEffect, useState } from "react";
import { Plus, X, Save } from "lucide-react";
import { getMyProfile, updateMyProfile } from "../../services/profile";
import Loading from "../../components/Loading";
import type { Profile as ProfileType } from "../../types";

export default function Profile() {
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    getMyProfile().then((res) => setProfile(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading your profile..." />;
  if (!profile) return null;

  function addSkill() {
    const s = skillInput.trim().toLowerCase();
    if (!s || profile!.skills.includes(s)) return;
    setProfile({ ...profile!, skills: [...profile!.skills, s] });
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setProfile({ ...profile!, skills: profile!.skills.filter((s) => s !== skill) });
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await updateMyProfile(profile);
      setProfile(res.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-lg font-semibold">Profile</h2>
      <p className="mb-6 text-sm text-[var(--color-text-muted)]">
        Your skills and experience shape which jobs SwipeX surfaces first — swiping refines it further.
      </p>

      <div className="card-surface space-y-5 rounded-2xl p-6">
        <Field label="Display name">
          <input
            value={profile.display_name}
            onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
            className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
          />
        </Field>

        <Field label="Bio">
          <textarea
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            rows={3}
            className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Location">
            <input
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
            />
          </Field>
          <Field label="Experience level">
            <select
              value={profile.experience_level}
              onChange={(e) => setProfile({ ...profile, experience_level: e.target.value })}
              className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
            >
              <option value="FRESHER">Fresher</option>
              <option value="MID">Mid-level</option>
              <option value="SENIOR">Senior</option>
            </select>
          </Field>
        </div>

        <Field label="Skills">
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((s) => (
              <span key={s} className="chip flex items-center gap-1 rounded-full px-3 py-1 text-xs">
                {s}
                <button onClick={() => removeSkill(s)} aria-label={`Remove ${s}`}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              placeholder="Add a skill and press Enter"
              className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
            />
            <button onClick={addSkill} className="btn-primary flex items-center gap-1 rounded-lg px-4 py-2.5 text-sm font-semibold">
              <Plus size={16} />
            </button>
          </div>
        </Field>

        <Field label="Resume summary">
          <textarea
            value={profile.resume_text}
            onChange={(e) => setProfile({ ...profile, resume_text: e.target.value })}
            rows={4}
            placeholder="Paste a short resume summary..."
            className="input-field w-full rounded-lg px-3 py-2.5 text-sm"
          />
        </Field>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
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
