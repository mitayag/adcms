import type { ReactNode } from 'react';
import { dashboardStatusStyles, type DashboardStatusTone } from '@adcms/ui';

export function StatusBadge({
  tone,
  children,
}: {
  tone: DashboardStatusTone;
  children: ReactNode;
}) {
  const style = dashboardStatusStyles[tone];
  return (
    <span
      className="inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-4"
      style={{ backgroundColor: style.background, color: style.color }}
    >
      {children}
    </span>
  );
}
