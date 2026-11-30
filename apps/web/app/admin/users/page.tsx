'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';
import { AdminTabs } from '../../../components/admin/admin-tabs';
import {
  ApiError,
  apiFetch,
  getMe,
  reauthenticate,
  type Branch,
  type MeResponse,
} from '../../../lib/auth-api';

interface UserRow {
  id: string;
  email: string;
  displayName: string;
  isActive: boolean;
  mfaEnabled: boolean;
  roles: { id: string; key: string; name: string }[];
  branches: (Branch & { isPrimary: boolean })[];
}
interface RoleRow {
  id: string;
  key: string;
  name: string;
  permissions: string[];
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState<UserRow | null>(null);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [roleKeys, setRoleKeys] = useState<string[]>([]);
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const can = (permission: string) => Boolean(me?.permissions.includes(permission));
  const pageSize = 25;

  async function loadUsers(targetPage = page, q = query) {
    const result = await apiFetch<{ items: UserRow[]; total: number }>(
      `/users?page=${targetPage}&pageSize=${pageSize}${q ? `&q=${encodeURIComponent(q)}` : ''}`,
    );
    setUsers(result.items);
    setTotal(result.total);
  }

  useEffect(() => {
    Promise.all([
      getMe(),
      apiFetch<{ items: UserRow[]; total: number }>('/users?page=1&pageSize=25'),
      apiFetch<RoleRow[]>('/roles'),
      apiFetch<Branch[]>('/branches'),
    ])
      .then(([meResult, userResult, roleResult, branchResult]) => {
        setMe(meResult);
        setUsers(userResult.items);
        setTotal(userResult.total);
        setRoles(roleResult);
        setBranches(branchResult);
      })
      .catch((cause) => {
        if (cause instanceof ApiError && cause.status === 401) router.replace('/login');
        else setError(cause instanceof ApiError ? cause.message : 'Unable to load users.');
      });
  }, [router]);

  function toggle(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  async function confirmPassword(): Promise<string> {
    const value = window.prompt('Confirm your administrator password for this change');
    if (!value) throw new Error('Re-authentication cancelled.');
    await reauthenticate(value);
    return value;
  }

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await confirmPassword();
      await apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify({ email, displayName, password, roleKeys, branchIds }),
      });
      setMessage('User created.');
      setShowCreate(false);
      setEmail('');
      setDisplayName('');
      setPassword('');
      setRoleKeys([]);
      setBranchIds([]);
      await loadUsers(1);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to create user.');
    } finally {
      setBusy(false);
    }
  }

  async function saveAccess(roleSet: string[], branchSet: string[]) {
    if (!selected) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await confirmPassword();
      if (can('user.role.manage'))
        await apiFetch(`/users/${selected.id}/roles`, {
          method: 'POST',
          body: JSON.stringify({ roleKeys: roleSet }),
        });
      if (can('user.branch.manage'))
        await apiFetch(`/users/${selected.id}/branches`, {
          method: 'POST',
          body: JSON.stringify({ branchIds: branchSet, primaryBranchId: branchSet[0] }),
        });
      setMessage('Access updated; affected sessions were revoked.');
      setSelected(null);
      await loadUsers();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to update access.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(user: UserRow) {
    setError(null);
    try {
      await confirmPassword();
      await apiFetch(`/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      await loadUsers();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to update user.');
    }
  }

  async function resetMfa(user: UserRow) {
    if (!window.confirm(`Reset MFA for ${user.displayName}? This revokes their sessions.`)) return;
    setError(null);
    try {
      await confirmPassword();
      await apiFetch(`/users/${user.id}/mfa/reset`, { method: 'POST' });
      setMessage('MFA reset; user must enroll again.');
      await loadUsers();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Unable to reset MFA.');
    }
  }

  const roleOptions = useMemo(() => roles, [roles]);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1
            className="text-[2rem] font-bold leading-tight"
            style={{ color: dashboardTokens.page.text }}
          >
            User management
          </h1>
          <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
            Accounts, roles, branch assignments and MFA status.
          </p>
        </div>
        {can('user.create') ? (
          <button
            type="button"
            onClick={() => setShowCreate((value) => !value)}
            className="rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white"
            style={{ background: dashboardTokens.accent.teal }}
          >
            {showCreate ? 'Close form' : 'Create user'}
          </button>
        ) : null}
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

      {showCreate && can('user.create') ? (
        <form
          onSubmit={createUser}
          className="mb-5 rounded-2xl border bg-white p-5"
          style={{ borderColor: dashboardTokens.page.border }}
        >
          <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
            Create staff account
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm"
                style={{ borderColor: dashboardTokens.page.border }}
              />
            </label>
            <label className="text-sm font-semibold">
              Display name
              <input
                required
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm"
                style={{ borderColor: dashboardTokens.page.border }}
              />
            </label>
            <label className="text-sm font-semibold">
              Temporary password
              <input
                type="password"
                required
                minLength={15}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-[10px] border px-3 py-2.5 text-sm"
                style={{ borderColor: dashboardTokens.page.border }}
              />
            </label>
          </div>
          {can('user.role.manage') ? (
            <fieldset className="mt-4">
              <legend className="text-sm font-semibold">Roles</legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {roleOptions.map((role) => (
                  <label key={role.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={roleKeys.includes(role.key)}
                      onChange={() => toggle(roleKeys, role.key, setRoleKeys)}
                    />
                    {role.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          {can('user.branch.manage') ? (
            <fieldset className="mt-4">
              <legend className="text-sm font-semibold">Branches</legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {branches.map((branch) => (
                  <label key={branch.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={branchIds.includes(branch.id)}
                      onChange={() => toggle(branchIds, branch.id, setBranchIds)}
                    />
                    {branch.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="mt-5 rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ background: dashboardTokens.accent.teal }}
          >
            {busy ? 'Creating…' : 'Create account'}
          </button>
        </form>
      ) : null}

      <div
        className="rounded-2xl border bg-white p-5"
        style={{ borderColor: dashboardTokens.page.border }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
            Accounts{' '}
            <span className="text-sm font-normal" style={{ color: dashboardTokens.page.textMuted }}>
              ({total})
            </span>
          </h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              loadUsers(1).catch((cause) =>
                setError(cause instanceof ApiError ? cause.message : 'Search failed.'),
              );
            }}
            className="flex gap-2"
          >
            <input
              aria-label="Search users"
              placeholder="Search name or email"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="rounded-[10px] border px-3 py-2 text-sm"
              style={{ borderColor: dashboardTokens.page.border }}
            />
            <button
              type="submit"
              className="rounded-[10px] px-3 py-2 text-sm font-semibold"
              style={{ background: dashboardTokens.page.headerBackground }}
            >
              Search
            </button>
          </form>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
            <thead>
              <tr style={{ background: dashboardTokens.page.headerBackground }}>
                {['Name', 'Email', 'Roles', 'Branches', 'MFA', 'Status', 'Actions'].map((label) => (
                  <th key={label} className="px-3 py-2 font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b last:border-0"
                  style={{ borderColor: dashboardTokens.page.border }}
                >
                  <td className="px-3 py-2 font-semibold">{user.displayName}</td>
                  <td className="px-3 py-2">{user.email}</td>
                  <td className="px-3 py-2">{user.roles.map((role) => role.key).join(', ')}</td>
                  <td className="px-3 py-2">
                    {user.branches.map((branch) => branch.code).join(', ')}
                  </td>
                  <td className="px-3 py-2">{user.mfaEnabled ? 'Enabled' : 'Not enabled'}</td>
                  <td className="px-3 py-2">{user.isActive ? 'Active' : 'Inactive'}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      {can('user.role.manage') || can('user.branch.manage') ? (
                        <button
                          type="button"
                          onClick={() => setSelected(user)}
                          className="font-semibold"
                          style={{ color: dashboardTokens.accent.teal }}
                        >
                          Access
                        </button>
                      ) : null}
                      {can('user.update') ? (
                        <button
                          type="button"
                          onClick={() => toggleActive(user)}
                          className="font-semibold"
                          style={{ color: user.isActive ? '#B00020' : dashboardTokens.accent.teal }}
                        >
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      ) : null}
                      {can('user.update') ? (
                        <button
                          type="button"
                          onClick={() => resetMfa(user)}
                          className="font-semibold"
                          style={{ color: '#8A5A00' }}
                        >
                          Reset MFA
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!users.length ? (
            <p
              className="py-8 text-center text-sm"
              style={{ color: dashboardTokens.page.textMuted }}
            >
              No accounts found.
            </p>
          ) : null}
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              const next = page - 1;
              setPage(next);
              void loadUsers(next);
            }}
            className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            style={{ borderColor: dashboardTokens.page.border }}
          >
            Previous
          </button>
          <span style={{ color: dashboardTokens.page.textMuted }}>
            Page {page} of {Math.max(1, Math.ceil(total / pageSize))}
          </span>
          <button
            type="button"
            disabled={page >= Math.ceil(total / pageSize)}
            onClick={() => {
              const next = page + 1;
              setPage(next);
              void loadUsers(next);
            }}
            className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            style={{ borderColor: dashboardTokens.page.border }}
          >
            Next
          </button>
        </div>
      </div>

      {selected ? (
        <AccessEditor
          user={selected}
          roles={roles}
          branches={branches}
          canRoles={can('user.role.manage')}
          canBranches={can('user.branch.manage')}
          busy={busy}
          onClose={() => setSelected(null)}
          onSave={saveAccess}
        />
      ) : null}
    </div>
  );
}

function AccessEditor({
  user,
  roles,
  branches,
  canRoles,
  canBranches,
  busy,
  onClose,
  onSave,
}: {
  user: UserRow;
  roles: RoleRow[];
  branches: Branch[];
  canRoles: boolean;
  canBranches: boolean;
  busy: boolean;
  onClose: () => void;
  onSave: (roles: string[], branches: string[]) => void;
}) {
  const [roleSet, setRoleSet] = useState(user.roles.map((role) => role.key));
  const [branchSet, setBranchSet] = useState(user.branches.map((branch) => branch.id));
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit access for ${user.displayName}`}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
        <h2 className="text-lg font-bold" style={{ color: dashboardTokens.page.text }}>
          Access for {user.displayName}
        </h2>
        {canRoles ? (
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Roles</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {roles.map((role) => (
                <label key={role.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={roleSet.includes(role.key)}
                    onChange={() =>
                      setRoleSet((current) =>
                        current.includes(role.key)
                          ? current.filter((item) => item !== role.key)
                          : [...current, role.key],
                      )
                    }
                  />
                  {role.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
        {canBranches ? (
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Branches</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {branches.map((branch) => (
                <label key={branch.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={branchSet.includes(branch.id)}
                    onChange={() =>
                      setBranchSet((current) =>
                        current.includes(branch.id)
                          ? current.filter((item) => item !== branch.id)
                          : [...current, branch.id],
                      )
                    }
                  />
                  {branch.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[10px] border px-4 py-2 text-sm font-semibold"
            style={{ borderColor: dashboardTokens.page.border }}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSave(roleSet, branchSet)}
            className="rounded-[10px] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            style={{ background: dashboardTokens.accent.teal }}
          >
            {busy ? 'Saving…' : 'Save access'}
          </button>
        </div>
      </div>
    </div>
  );
}
