import Link from 'next/link';
import { publicConfig } from '@adcms/config';
import { Badge } from '@adcms/ui';

export default function HomePage() {
  const {
    appName,
    appShortName,
    appVersion,
    appStage,
    targetRelease,
    clinicName,
    clinicTagline,
    clinicPractitioner,
    timezone,
    currency,
  } = publicConfig;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-4">
            {/* Original clinic asset; preserved and served unmodified. */}
            <img
              src="/branding/clinic-logo.png"
              alt="Alejandrino Dental Clinic logo"
              width={220}
              height={106}
              className="h-auto w-44 sm:w-52"
            />
            <div className="hidden border-l border-slate-200 pl-4 sm:block">
              <p className="text-sm font-semibold tracking-wide text-adcms-navy">{appShortName}</p>
              <p className="text-xs text-adcms-ink-muted">Development foundation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="success">Foundation active</Badge>
            <span className="text-sm text-adcms-ink-muted">v{appVersion}</span>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-adcms-ink-muted">
            {clinicTagline}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight text-adcms-navy sm:text-4xl">
            {appName}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-adcms-ink-muted">
            {clinicName} — {clinicPractitioner}. This is the Stage 1B development foundation. It
            contains no patient records, appointments, reports, financial data or business
            functionality.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Info label="Application version" value={`v${appVersion}`} />
            <Info label="Foundation stage" value={appStage} />
            <Info label="Target release" value={`v${targetRelease}`} />
            <Info label="Time zone" value={timezone} />
            <Info label="Currency" value={currency} />
            <Info label="Web health" value="/api/health" />
            <Info label="API health" value="/api/v1/health" />
            <Info label="Data mode" value="No patient data" />
          </div>

          <Link
            href="/dashboard"
            className="mt-7 inline-flex items-center gap-2 rounded-[10px] bg-adcms-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#080C6B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adcms-navy"
          >
            Open Dashboard Design Baseline <span aria-hidden="true">→</span>
          </Link>

          <div className="mt-8 rounded-lg border border-slate-200 bg-adcms-light p-4">
            <h2 className="text-base font-semibold text-adcms-navy">What is available now</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-adcms-ink-muted">
              <li>Strict TypeScript workspace with pinned tooling.</li>
              <li>Next.js web app and NestJS API health foundations.</li>
              <li>Shared configuration, validation and design tokens.</li>
              <li>Automated unit, integration and browser smoke tests.</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-5xl px-4 py-4 text-xs text-adcms-ink-muted sm:px-6">
          Internal development build. Authentication, business modules and deployment are
          intentionally not implemented in Stage 1B.
        </div>
      </footer>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-adcms-ink-muted">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-adcms-navy">{value}</dd>
    </div>
  );
}
