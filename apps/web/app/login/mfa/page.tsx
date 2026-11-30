'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';
import { ApiError, apiFetch, getMe } from '../../../lib/auth-api';

export default function MfaChallengePage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [recovery, setRecovery] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getMe()
      .then((me) => {
        if (me.mfaSetupRequired) setSetupRequired(true);
        if (!me.mfaPending && !me.mfaSetupRequired) router.replace('/dashboard');
      })
      .catch(() => router.replace('/login'));
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiFetch<{ verified: boolean }>('/auth/mfa/verify', {
        method: 'POST',
        body: JSON.stringify({ code, recovery }),
      });
      const next = new URLSearchParams(window.location.search).get('next');
      router.replace(next && next.startsWith('/') ? next : '/dashboard');
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Verification failed.');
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
        className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-xl"
        style={{ borderColor: dashboardTokens.page.border }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-[0.14em]"
          style={{ color: dashboardTokens.accent.teal }}
        >
          Second factor
        </p>
        <h1 className="mt-2 text-2xl font-bold" style={{ color: dashboardTokens.page.text }}>
          Verify your identity
        </h1>
        <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
          {recovery
            ? 'Enter one unused recovery code.'
            : 'Enter the 6-digit code from your authenticator app.'}
        </p>
        {setupRequired ? (
          <div className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            MFA enrollment is required before privileged access.{' '}
            <Link className="font-semibold underline" href="/account/mfa">
              Set up MFA
            </Link>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label
              className="block text-sm font-semibold"
              style={{ color: dashboardTokens.page.text }}
            >
              {recovery ? 'Recovery code' : 'Authenticator code'}
              <input
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm uppercase tracking-widest outline-none focus:border-[#078F8F] focus:ring-2 focus:ring-[#078F8F]/20"
                style={{ borderColor: dashboardTokens.page.border }}
                autoComplete="one-time-code"
                inputMode={recovery ? 'text' : 'numeric'}
                value={code}
                onChange={(event) => setCode(event.target.value)}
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
              {busy ? 'Verifying…' : 'Verify'}
            </button>
          </form>
        )}
        <button
          type="button"
          className="mt-4 text-sm font-semibold underline"
          style={{ color: dashboardTokens.accent.teal }}
          onClick={() => {
            setRecovery((value) => !value);
            setCode('');
            setError(null);
          }}
        >
          {recovery ? 'Use authenticator code' : 'Use a recovery code'}
        </button>
        <p className="mt-6 text-xs" style={{ color: dashboardTokens.page.textMuted }}>
          Need to start over?{' '}
          <Link className="font-semibold underline" href="/login">
            Return to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
