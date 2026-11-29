export default function DashboardLoading() {
  return (
    <div className="animate-pulse" aria-label="Loading dashboard" role="status">
      <div className="h-9 w-48 rounded-lg bg-slate-200" />
      <div className="mt-2 h-4 w-80 max-w-full rounded bg-slate-200" />
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-[136px] rounded-2xl border border-adcms-line bg-white" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2.35fr)_minmax(320px,1fr)]">
        <div className="h-[360px] rounded-2xl border border-adcms-line bg-white" />
        <div className="h-[360px] rounded-2xl border border-adcms-line bg-white" />
      </div>
    </div>
  );
}
