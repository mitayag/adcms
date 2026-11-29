import type { ReactNode } from 'react';
import { Card } from './card';
import { dashboardTokens, type DashboardStatusTone } from '@adcms/ui';

const tones = {
  teal: { background: dashboardTokens.kpi.teal, color: '#078F8F' },
  orange: { background: dashboardTokens.kpi.orange, color: '#C2410C' },
  blue: { background: dashboardTokens.kpi.blue, color: '#0369A1' },
  green: { background: dashboardTokens.kpi.green, color: '#15803D' },
  pink: { background: dashboardTokens.kpi.pink, color: '#BE185D' },
  purple: { background: dashboardTokens.kpi.purple, color: '#6D28D9' },
} as const;

const detailColors: Record<DashboardStatusTone | 'muted', string> = {
  success: '#15803D',
  warning: '#B45309',
  info: '#1D4ED8',
  purple: '#6D28D9',
  neutral: '#64748B',
  danger: '#DC2626',
  muted: '#64748B',
};

export function KpiCard({
  label,
  value,
  detail,
  detailTone = 'muted',
  tone,
  icon,
}: {
  label: string;
  value: string;
  detail?: string;
  detailTone?: DashboardStatusTone | 'muted';
  tone: keyof typeof tones;
  icon: ReactNode;
}) {
  const palette = tones[tone];
  return (
    <Card className="flex min-h-[130px] min-w-0 items-start gap-2.5 p-3.5" data-testid="kpi-card">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: palette.background, color: palette.color }}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-medium leading-4 text-adcms-muted">{label}</p>
        <p className="mt-1 whitespace-nowrap text-[1.5rem] font-bold leading-7 tracking-[-0.03em] text-adcms-ink">
          {value}
        </p>
        {detail ? (
          <p
            className="mt-1 text-[10.5px] font-medium leading-3.5"
            style={{ color: detailColors[detailTone] }}
          >
            {detail}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
