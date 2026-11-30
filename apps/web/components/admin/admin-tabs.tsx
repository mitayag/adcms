'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { dashboardTokens } from '@adcms/ui';

const tabs = [
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/roles', label: 'Roles & permissions' },
  { href: '/admin/audit', label: 'Audit logs' },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav className="mb-5 flex flex-wrap gap-2" aria-label="Administration sections">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="rounded-[10px] px-3 py-2 text-sm font-semibold"
            style={{
              color: active ? '#FFFFFF' : dashboardTokens.accent.teal,
              background: active ? dashboardTokens.accent.teal : dashboardTokens.accent.tealSoft,
            }}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
