import type { ReactNode } from 'react';

export function SectionHeader({
  icon,
  title,
  meta,
  action,
}: {
  icon: ReactNode;
  title: string;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="text-adcms-teal" aria-hidden="true">
          {icon}
        </span>
        <h2 className="truncate text-lg font-bold tracking-tight text-adcms-ink">{title}</h2>
      </div>
      <div className="flex items-center gap-4 text-sm text-adcms-muted">
        {meta}
        {action}
      </div>
    </div>
  );
}
