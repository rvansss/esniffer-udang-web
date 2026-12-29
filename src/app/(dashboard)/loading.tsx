/**
 * Batas loading tingkat route group `(dashboard)` (Next.js App Router).
 * Menampilkan kerangka ringan bertoken v2 di dalam `DashboardShell` agar
 * perpindahan antarhalaman tidak menahan tampilan halaman sebelumnya atau
 * memicu kilatan tata letak.
 */
export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Memuat halaman"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <div className="h-8 w-56 rounded-lg bg-[var(--st)] motion-safe:animate-pulse" />
        <div className="h-5 w-72 max-w-full rounded-lg bg-[var(--st)] motion-safe:animate-pulse" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="h-32 rounded-2xl border border-[var(--bd)] bg-[var(--nav)] motion-safe:animate-pulse" />
        <div className="h-32 rounded-2xl border border-[var(--bd)] bg-[var(--nav)] motion-safe:animate-pulse" />
        <div className="hidden h-32 rounded-2xl border border-[var(--bd)] bg-[var(--nav)] motion-safe:animate-pulse xl:block" />
      </div>
      <div className="h-64 rounded-2xl border border-[var(--bd)] bg-[var(--nav)] motion-safe:animate-pulse" />
    </div>
  );
}
