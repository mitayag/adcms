'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';
import { AdminTabs } from '../../../components/admin/admin-tabs';
import { ApiError, apiFetch, getMe } from '../../../lib/auth-api';

interface AuditRow {
  id: string;
  occurredAt: string;
  actorType: string;
  actorUserId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  severity: string;
  branchId: string | null;
}
interface AuditPage {
  items: AuditRow[];
  total: number;
  page: number;
  pageSize: number;
}

export default function AuditPage() {
  const router = useRouter();
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [error, setError] = useState<string | null>(null);
  const pageSize = 25;

  async function load(targetPage = page, filter = action) {
    const result = await apiFetch<AuditPage>(
      `/audit-logs?page=${targetPage}&pageSize=${pageSize}${filter ? `&action=${encodeURIComponent(filter)}` : ''}`,
    );
    setRows(result.items);
    setTotal(result.total);
  }

  useEffect(() => {
    getMe()
      .then(() => load())
      .catch((cause) => {
        if (cause instanceof ApiError && cause.status === 401) router.replace('/login');
        else setError(cause instanceof ApiError ? cause.message : 'Unable to load audit logs.');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div>
      <div>
        <h1
          className="text-[2rem] font-bold leading-tight"
          style={{ color: dashboardTokens.page.text }}
        >
          Audit logs
        </h1>
        <p className="mt-1 text-sm" style={{ color: dashboardTokens.page.textMuted }}>
          Append-only security and authentication activity.
        </p>
      </div>
      <AdminTabs />
      {error ? (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      <div
        className="rounded-2xl border bg-white p-5"
        style={{ borderColor: dashboardTokens.page.border }}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            void load(1);
          }}
          className="mb-4 flex flex-wrap gap-2"
        >
          <input
            aria-label="Filter by action"
            placeholder="Filter action, e.g. auth.login"
            value={action}
            onChange={(event) => setAction(event.target.value)}
            className="min-w-[260px] rounded-[10px] border px-3 py-2 text-sm"
            style={{ borderColor: dashboardTokens.page.border }}
          />
          <button
            type="submit"
            className="rounded-[10px] px-3 py-2 text-sm font-semibold"
            style={{ background: dashboardTokens.page.headerBackground }}
          >
            Filter
          </button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
            <thead>
              <tr style={{ background: dashboardTokens.page.headerBackground }}>
                {['Occurred', 'Severity', 'Action', 'Actor', 'Entity', 'Branch'].map((label) => (
                  <th key={label} className="px-3 py-2 font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b last:border-0"
                  style={{ borderColor: dashboardTokens.page.border }}
                >
                  <td className="px-3 py-2 whitespace-nowrap">
                    {new Date(row.occurredAt).toLocaleString()}
                  </td>
                  <td className="px-3 py-2">{row.severity}</td>
                  <td className="px-3 py-2 font-semibold">{row.action}</td>
                  <td className="px-3 py-2">
                    {row.actorType}
                    {row.actorUserId ? ` · ${row.actorUserId.slice(0, 8)}` : ''}
                  </td>
                  <td className="px-3 py-2">
                    {row.entityType}
                    {row.entityId ? ` · ${row.entityId.slice(0, 8)}` : ''}
                  </td>
                  <td className="px-3 py-2">{row.branchId ? row.branchId.slice(0, 8) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length ? (
            <p
              className="py-8 text-center text-sm"
              style={{ color: dashboardTokens.page.textMuted }}
            >
              No audit entries match the filter.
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
              void load(next);
            }}
            className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            style={{ borderColor: dashboardTokens.page.border }}
          >
            Previous
          </button>
          <span style={{ color: dashboardTokens.page.textMuted }}>
            {total} entries · page {page} of {Math.max(1, Math.ceil(total / pageSize))}
          </span>
          <button
            type="button"
            disabled={page >= Math.ceil(total / pageSize)}
            onClick={() => {
              const next = page + 1;
              setPage(next);
              void load(next);
            }}
            className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            style={{ borderColor: dashboardTokens.page.border }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
