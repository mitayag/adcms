'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';
import { ApiError, apiFetch, getMe, logout, type MeResponse } from '../../lib/auth-api';

export default function AccountPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getMe()
      .then(setMe)
      .catch(() => router.replace('/login'));
  }, [router]);

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch('/auth/password/change', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setMessage('Password changed. All sessions were revoked; sign in again.');
      setCurrentPassword('');
      setNewPassword('');
      window.setTimeout(() => router.replace('/login'), 1200);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Password change failed.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await logout();
    } finally {
      router.replace('/login');
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1
            className="text-[2rem] font-bold leading-tight"
            style={{ color: dashboardTokens.page.text }}
          >
            Account settings
          </h1>
          <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
            Profile, security and session controls.
          </p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="rounded-[10px] border px-4 py-2.5 text-sm font-semibold text-red-700"
          style={{ borderColor: dashboardTokens.page.border }}
        >
          Sign out
        </button>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <section
          className="rounded-2xl border bg-white p-5"
          style={{ borderColor: dashboardTokens.page.border }}
        >
          <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
            Identity
          </h2>
          {me ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: dashboardTokens.page.textMuted }}
                >
                  Name
                </dt>
                <dd className="mt-1 font-semibold">{me.user.displayName}</dd>
              </div>
              <div>
                <dt
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: dashboardTokens.page.textMuted }}
                >
                  Email
                </dt>
                <dd className="mt-1">{me.user.email}</dd>
              </div>
              <div>
                <dt
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: dashboardTokens.page.textMuted }}
                >
                  Roles
                </dt>
                <dd className="mt-1">{me.roles.join(', ')}</dd>
              </div>
              <div>
                <dt
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: dashboardTokens.page.textMuted }}
                >
                  Branches
                </dt>
                <dd className="mt-1">
                  {me.branches.map((branch) => branch.name).join(', ') || 'None assigned'}
                </dd>
              </div>
              <div>
                <dt
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: dashboardTokens.page.textMuted }}
                >
                  MFA
                </dt>
                <dd className="mt-1">{me.user.mfaEnabled ? 'Enabled' : 'Not enabled'}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
              Loading account…
            </p>
          )}
          <Link
            href="/account/mfa"
            className="mt-5 inline-flex rounded-[10px] px-4 py-2.5 text-sm font-semibold"
            style={{
              background: dashboardTokens.accent.tealSoft,
              color: dashboardTokens.accent.tealDark,
            }}
          >
            {me?.user.mfaEnabled ? 'Review MFA status' : 'Set up MFA'}
          </Link>
        </section>

        <section
          className="rounded-2xl border bg-white p-5"
          style={{ borderColor: dashboardTokens.page.border }}
        >
          <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
            Change password
          </h2>
          <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
            Changing your password revokes all active sessions.
          </p>
          <form className="mt-4 space-y-4" onSubmit={changePassword}>
            <label className="block text-sm font-semibold">
              Current password
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm"
                style={{ borderColor: dashboardTokens.page.border }}
              />
            </label>
            <label className="block text-sm font-semibold">
              New password
              <input
                type="password"
                autoComplete="new-password"
                minLength={15}
                maxLength={128}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm"
                style={{ borderColor: dashboardTokens.page.border }}
              />
            </label>
            {error ? (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            ) : null}
            {message ? (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                {message}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy}
              className="rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              style={{ background: dashboardTokens.accent.teal }}
            >
              {busy ? 'Updating…' : 'Change password'}
            </button>
          </form>
        </section>
      </div>
      <div
        className="mt-5 rounded-2xl border bg-white p-5"
        style={{ borderColor: dashboardTokens.page.border }}
      >
        <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
          Access scope
        </h2>
        <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
          Permissions are enforced by the API on every request, not by navigation alone.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {me?.permissions.slice(0, 24).map((permission) => (
            <span
              key={permission}
              className="rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{
                background: dashboardTokens.page.headerBackground,
                color: dashboardTokens.page.textMuted,
              }}
            >
              {permission}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
