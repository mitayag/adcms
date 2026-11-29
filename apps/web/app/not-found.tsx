import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl items-center px-4 py-10">
      <section className="w-full rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-adcms-ink-muted">404</p>
        <h1 className="mt-2 text-2xl font-bold text-adcms-navy">Page not found</h1>
        <p className="mt-2 text-sm leading-6 text-adcms-ink-muted">
          This route does not exist in the Stage 1B development foundation.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-md bg-adcms-navy px-4 py-2 text-sm font-semibold text-white"
        >
          Return to home
        </Link>
      </section>
    </main>
  );
}
