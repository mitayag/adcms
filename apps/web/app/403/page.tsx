import Link from 'next/link';
import { dashboardTokens } from '@adcms/ui';

export default function ForbiddenPage() {
  return (
    <main
      className="flex min-h-dvh items-center justify-center p-6"
      style={{ background: dashboardTokens.page.background }}
    >
      <section
        className="w-full max-w-md rounded-2xl border bg-white p-7 text-center shadow-lg"
        style={{ borderColor: dashboardTokens.page.border }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-[0.16em]"
          style={{ color: dashboardTokens.accent.teal }}
        >
          403 · Access denied
        </p>
        <h1 className="mt-2 text-2xl font-bold" style={{ color: dashboardTokens.page.text }}>
          You do not have access
        </h1>
        <p className="mt-2 text-sm leading-6" style={{ color: dashboardTokens.page.textMuted }}>
          This area requires a permission or branch assignment that your account does not have. No
          protected data was returned.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white"
          style={{ background: dashboardTokens.accent.teal }}
        >
          Return to dashboard
        </Link>
      </section>
    </main>
  );
}
