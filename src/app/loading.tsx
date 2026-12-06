export default function Loading() {
  return (
    <div className="grid min-h-[100svh] place-items-center bg-[rgb(var(--bg))]">
      <div className="flex flex-col items-center gap-3 text-[rgb(var(--muted))]">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-brand-500/25 border-t-brand-500" />
        <p className="text-sm">Memuat…</p>
      </div>
    </div>
  );
}
