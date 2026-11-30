'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';
import { AdminTabs } from '../../../components/admin/admin-tabs';
import { ApiError, apiFetch, getMe, reauthenticate, type MeResponse } from '../../../lib/auth-api';

interface RoleRow {
  id: string;
  key: string;
  name: string;
  permissions: string[];
}
interface PermissionRow {
  id: string;
  key: string;
  description: string | null;
}

export default function RolesPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      getMe(),
      apiFetch<RoleRow[]>('/roles'),
      apiFetch<PermissionRow[]>('/roles/permissions'),
    ])
      .then(([meResult, roleResult, permissionResult]) => {
        setMe(meResult);
        setRoles(roleResult);
        setPermissions(permissionResult);
        if (roleResult[0]) {
          setSelectedId(roleResult[0].id);
          setSelectedPermissions(roleResult[0].permissions);
        }
      })
      .catch((cause) => {
        if (cause instanceof ApiError && cause.status === 401) router.replace('/login');
        else setError(cause instanceof ApiError ? cause.message : 'Unable to load roles.');
      });
  }, [router]);

  const selected = roles.find((role) => role.id === selectedId) ?? null;
  const canManage =
    Boolean(me?.permissions.includes('role.manage')) && selected?.key !== 'SUPER_ADMIN';

  async function save() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const password = window.prompt('Confirm your administrator password for this role change');
      if (!password) throw new Error('Re-authentication cancelled.');
      await reauthenticate(password);
      await apiFetch(`/roles/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ permissionKeys: selectedPermissions }),
      });
      setMessage('Role permissions updated; affected sessions were revoked.');
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to update role.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div>
        <h1
          className="text-[2rem] font-bold leading-tight"
          style={{ color: dashboardTokens.page.text }}
        >
          Roles & permissions
        </h1>
        <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
          Approved RBAC bundles. The Super Administrator role is protected.
        </p>
      </div>
      <AdminTabs />
      {error ? (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </p>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div
          className="rounded-2xl border bg-white p-3"
          style={{ borderColor: dashboardTokens.page.border }}
        >
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => {
                setSelectedId(role.id);
                setSelectedPermissions(role.permissions);
              }}
              className="mb-1 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold"
              style={{
                background:
                  selectedId === role.id ? dashboardTokens.accent.tealSoft : 'transparent',
                color:
                  selectedId === role.id
                    ? dashboardTokens.accent.tealDark
                    : dashboardTokens.page.text,
              }}
            >
              {role.name}
              <span
                className="ml-2 text-xs font-normal"
                style={{ color: dashboardTokens.page.textMuted }}
              >
                {role.permissions.length}
              </span>
            </button>
          ))}
        </div>
        <div
          className="rounded-2xl border bg-white p-5"
          style={{ borderColor: dashboardTokens.page.border }}
        >
          {selected ? (
            <>
              <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
                {selected.name}
              </h2>
              <p className="mt-1 text-xs" style={{ color: dashboardTokens.page.textMuted }}>
                {selected.key}
              </p>
              {selected.key === 'SUPER_ADMIN' ? (
                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  The Super Administrator role always holds every approved permission and cannot be
                  edited.
                </p>
              ) : null}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {permissions.map((permission) => (
                  <label
                    key={permission.id}
                    className="flex items-start gap-2 rounded-lg border p-2 text-sm"
                    style={{ borderColor: dashboardTokens.page.border }}
                  >
                    <input
                      type="checkbox"
                      disabled={!canManage}
                      checked={selectedPermissions.includes(permission.key)}
                      onChange={() =>
                        setSelectedPermissions((current) =>
                          current.includes(permission.key)
                            ? current.filter((item) => item !== permission.key)
                            : [...current, permission.key],
                        )
                      }
                    />
                    <span>
                      <span className="block font-semibold">{permission.key}</span>
                      <span className="text-xs" style={{ color: dashboardTokens.page.textMuted }}>
                        {permission.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              {canManage ? (
                <button
                  type="button"
                  onClick={save}
                  disabled={busy}
                  className="mt-5 rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                  style={{ background: dashboardTokens.accent.teal }}
                >
                  {busy ? 'Saving…' : 'Save permissions'}
                </button>
              ) : null}
            </>
          ) : (
            <p className="text-sm" style={{ color: dashboardTokens.page.textMuted }}>
              Select a role.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
