import { CalendarDays, MoreVertical, UserRound } from 'lucide-react';
import { Card } from '../ui/card';
import { SectionHeader } from '../ui/section-header';
import { StatusBadge } from '../ui/status-badge';
import { previewReservations } from '../../lib/dashboard-preview';

export function PendingReservations() {
  return (
    <Card className="p-4" aria-labelledby="pending-reservations-title">
      <SectionHeader
        icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
        title={`Pending Reservations (${previewReservations.length})`}
        action={
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm font-semibold text-adcms-teal disabled:cursor-not-allowed"
            title="Reservation module is not implemented in Stage 1B"
            aria-disabled="true"
            disabled
          >
            View All <span aria-hidden="true">→</span>
          </button>
        }
      />
      <ul className="mt-3 space-y-1">
        {previewReservations.map((reservation) => (
          <li
            key={reservation.name}
            className="flex items-center gap-3 rounded-lg px-1 py-1.5 hover:bg-adcms-page"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#CFEFF3] text-adcms-teal">
              <UserRound className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-adcms-ink">{reservation.name}</p>
              <p className="truncate text-xs text-adcms-muted">{reservation.service}</p>
            </div>
            <span className="hidden text-xs font-medium text-adcms-muted sm:block">
              {reservation.time}
            </span>
            <StatusBadge tone={reservation.tone}>{reservation.status}</StatusBadge>
            <button
              type="button"
              className="rounded-md p-1 text-adcms-muted opacity-50"
              aria-label={`Actions for ${reservation.name}`}
              aria-disabled="true"
              disabled
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
