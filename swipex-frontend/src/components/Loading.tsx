export default function Loading({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center gap-3 text-[var(--color-text-muted)]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
