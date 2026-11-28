'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl items-center px-4 py-10">
      <section className="w-full rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-adcms-ink-muted">
          Application error
        </p>
        <h1 className="mt-2 text-2xl font-bold text-adcms-navy">Something went wrong</h1>
        <p className="mt-2 text-sm leading-6 text-adcms-ink-muted">
          The page could not be displayed. No patient or financial data is shown in this development
          foundation. You can try the page again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-md bg-adcms-navy px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
