'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';
import { ApiError, apiFetch, getMe, reauthenticate, type MeResponse } from '../../../lib/auth-api';

interface Enrollment {
  secret: string;
  otpauthUrl: string;
  qrDataUrl: string;
}

export default function MfaEnrollmentPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getMe()
      .then(setMe)
      .catch(() => router.replace('/login'));
  }, [router]);

  async function start() {
    setBusy(true);
    setError(null);
    try {
      await reauthenticate(password);
      setEnrollment(await apiFetch<Enrollment>('/auth/mfa/enroll', { method: 'POST' }));
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to start MFA enrollment.');
    } finally {
      setBusy(false);
    }
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await reauthenticate(password);
      const result = await apiFetch<{ recoveryCodes: string[] }>('/auth/mfa/confirm', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      setRecoveryCodes(result.recoveryCodes);
      setEnrollment(null);
      setMe((current) =>
        current
          ? {
              ...current,
              user: { ...current.user, mfaEnabled: true },
              mfaSetupRequired: false,
              mfaPending: false,
            }
          : current,
      );
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to confirm MFA.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1
            className="text-[2rem] font-bold leading-tight"
            style={{ color: dashboardTokens.page.text }}
          >
            Multi-factor authentication
          </h1>
          <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
            TOTP enrollment for privileged account protection.
          </p>
        </div>
        <Link
          href="/account"
          className="rounded-[10px] border px-4 py-2.5 text-sm font-semibold"
          style={{ borderColor: dashboardTokens.page.border }}
        >
          Back to account
        </Link>
      </div>

      <section
        className="mt-5 rounded-2xl border bg-white p-5"
        style={{ borderColor: dashboardTokens.page.border }}
      >
        {error ? (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        {recoveryCodes ? (
          <div>
            <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
              MFA enabled
            </h2>
            <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
              Store these single-use recovery codes securely. They will not be shown again.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {recoveryCodes.map((item) => (
                <code
                  key={item}
                  className="rounded-lg border px-3 py-2 text-sm"
                  style={{ borderColor: dashboardTokens.page.border }}
                >
                  {item}
                </code>
              ))}
            </div>
            <button
              type="button"
              onClick={() => router.replace('/dashboard')}
              className="mt-5 rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white"
              style={{ background: dashboardTokens.accent.teal }}
            >
              Continue to dashboard
            </button>
          </div>
        ) : me?.user.mfaEnabled ? (
          <div>
            <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
              MFA is enabled
            </h2>
            <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
              Your account uses an authenticator app. Contact a Super Administrator if you need an
              MFA reset.
            </p>
            <Link
              href="/dashboard"
              className="mt-5 inline-flex rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white"
              style={{ background: dashboardTokens.accent.teal }}
            >
              Return to dashboard
            </Link>
          </div>
        ) : enrollment ? (
          <div className="grid gap-6 md:grid-cols-[260px_1fr]">
            <div>
              <img
                src={enrollment.qrDataUrl}
                alt="Authenticator app QR code"
                width={240}
                height={240}
                className="rounded-xl border p-2"
                style={{ borderColor: dashboardTokens.page.border }}
              />
            </div>
            <form onSubmit={confirm} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
                  Scan and confirm
                </h2>
                <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
                  Scan the QR code with an authenticator app, then enter the 6-digit code.
                </p>
              </div>
              <label className="block text-sm font-semibold">
                Manual setup key
                <code
                  className="mt-1 block break-all rounded-lg px-3 py-2 text-xs"
                  style={{ background: dashboardTokens.page.headerBackground }}
                >
                  {enrollment.secret}
                </code>
              </label>
              <label className="block text-sm font-semibold">
                Your password
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm"
                  style={{ borderColor: dashboardTokens.page.border }}
                />
              </label>
              <label className="block text-sm font-semibold">
                Authenticator code
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm tracking-widest"
                  style={{ borderColor: dashboardTokens.page.border }}
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                style={{ background: dashboardTokens.accent.teal }}
              >
                {busy ? 'Confirming…' : 'Enable MFA'}
              </button>
            </form>
          </div>
        ) : (
          <div>
            <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
              Set up an authenticator app
            </h2>
            <p
              className="mt-1 max-w-xl text-sm leading-6"
              style={{ color: dashboardTokens.page.textMuted }}
            >
              MFA is required for privileged roles. Enrollment generates a TOTP secret and ten
              single-use recovery codes. The secret is encrypted at rest. Confirm your password
              first.
            </p>
            <label className="mt-4 block text-sm font-semibold">
              Your password
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm"
                style={{ borderColor: dashboardTokens.page.border }}
              />
            </label>
            <button
              type="button"
              onClick={start}
              disabled={busy || !me}
              className="mt-5 rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              style={{ background: dashboardTokens.accent.teal }}
            >
              {busy ? 'Preparing…' : 'Start MFA enrollment'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
