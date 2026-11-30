'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';
import { login, ApiError } from '../../lib/auth-api';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.documentElement.style.background = dashboardTokens.page.background;
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await login(email, password);
      const nextPath = params.get('next');
      if (result.mfaRequired) {
        router.replace(`/login/mfa${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`);
      } else if (result.mfaSetupRequired) {
        router.replace('/account/mfa');
      } else {
        router.replace(nextPath && nextPath.startsWith('/') ? nextPath : '/dashboard');
      }
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      className="flex min-h-dvh items-center justify-center px-4 py-10"
      style={{ background: dashboardTokens.page.background }}
    >
      <section
        className="w-full max-w-[980px] overflow-hidden rounded-2xl border bg-white shadow-xl md:grid md:grid-cols-[0.95fr_1.05fr]"
        style={{ borderColor: dashboardTokens.page.border }}
      >
        <div
          className="flex flex-col justify-between p-8 text-white md:p-10"
          style={{
            background: `linear-gradient(145deg, ${dashboardTokens.sidebar.background} 0%, ${dashboardTokens.sidebar.backgroundDeep} 100%)`,
          }}
        >
          <div>
            <img
              src="/branding/clinic-logo.png"
              alt="Alejandrino Dental Clinic logo"
              width={190}
              height={92}
              className="h-auto w-40 brightness-0 invert"
            />
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              ADCMS · Secure access
            </p>
            <h1 className="mt-3 max-w-xs text-3xl font-bold leading-tight">
              Alejandrino Dental Clinic
            </h1>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/75">
              Authorized staff access to clinic operations, identity and audit controls.
            </p>
          </div>
          <p className="mt-10 text-xs text-white/60">
            Synthetic development environment · No patient data
          </p>
        </div>

        <div className="p-7 sm:p-10">
          <p
            className="text-xs font-semibold uppercase tracking-[0.14em]"
            style={{ color: dashboardTokens.accent.teal }}
          >
            Staff sign in
          </p>
          <h2 className="mt-2 text-2xl font-bold" style={{ color: dashboardTokens.page.text }}>
            Welcome back
          </h2>
          <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
            Use your ADCMS account. Privileged roles require MFA.
          </p>

          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label
              className="block text-sm font-semibold"
              style={{ color: dashboardTokens.page.text }}
            >
              Email
              <input
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm outline-none focus:border-[#078F8F] focus:ring-2 focus:ring-[#078F8F]/20"
                style={{ borderColor: dashboardTokens.page.border }}
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label
              className="block text-sm font-semibold"
              style={{ color: dashboardTokens.page.text }}
            >
              Password
              <input
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm outline-none focus:border-[#078F8F] focus:ring-2 focus:ring-[#078F8F]/20"
                style={{ borderColor: dashboardTokens.page.border }}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error ? (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              style={{ background: dashboardTokens.accent.teal }}
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="mt-5 text-xs leading-5" style={{ color: dashboardTokens.page.textMuted }}>
            Access is limited to authorized staff. All sign-in attempts are audited.
          </p>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<main className="flex min-h-dvh items-center justify-center">Loading…</main>}
    >
      <LoginForm />
    </Suspense>
  );
}
