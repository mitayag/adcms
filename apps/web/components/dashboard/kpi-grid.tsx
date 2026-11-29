import {
  CalendarClock,
  CalendarDays,
  ClipboardList,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { KpiCard } from '../ui/kpi-card';
import { previewKpis } from '../../lib/dashboard-preview';

const icons = {
  calendar: CalendarDays,
  'calendar-clock': CalendarClock,
  users: Users,
  wallet: Wallet,
  clipboard: ClipboardList,
  shield: ShieldCheck,
} as const;

export function KpiGrid() {
  return (
    <section
      aria-label="Key performance indicators"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6"
    >
      {previewKpis.map((kpi) => {
        const Icon = icons[kpi.icon];
        return (
          <KpiCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            detail={kpi.detail || undefined}
            detailTone={kpi.detailTone}
            tone={kpi.tone}
            icon={<Icon className="h-6 w-6" strokeWidth={1.9} />}
          />
        );
      })}
    </section>
  );
}
