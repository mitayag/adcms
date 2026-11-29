'use client';

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-adcms-line bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-adcms-muted">
        Dashboard error
      </p>
      <h1 className="mt-2 text-2xl font-bold text-adcms-ink">
        The dashboard could not be displayed
      </h1>
      <p className="mt-2 text-sm leading-6 text-adcms-muted">
        No patient or financial data is shown in this design-baseline preview. Try loading the
        dashboard again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 rounded-[10px] bg-adcms-teal px-4 py-2 text-sm font-semibold text-white hover:bg-adcms-teal-dark"
      >
        Try again
      </button>
    </div>
  );
}
