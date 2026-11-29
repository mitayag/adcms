import { CalendarDays, MoreVertical } from 'lucide-react';
import { Card } from '../ui/card';
import { SectionHeader } from '../ui/section-header';
import { StatusBadge } from '../ui/status-badge';
import { previewAppointments } from '../../lib/dashboard-preview';

export function AppointmentsTable() {
  return (
    <Card className="p-4" aria-labelledby="today-appointments-title">
      <SectionHeader
        icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
        title="Today's Appointments"
        meta={<span className="hidden sm:inline">Tue, Nov 28, 2026</span>}
        action={
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm font-semibold text-adcms-teal disabled:cursor-not-allowed"
            title="Full scheduling module is not implemented in Stage 1B"
            aria-disabled="true"
            disabled
          >
            View Full Schedule <span aria-hidden="true">→</span>
          </button>
        }
      />
      <div className="relative mt-4 w-full min-w-0 max-w-full overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
          <caption className="sr-only">
            Synthetic preview of today&apos;s appointments. Not operational data.
          </caption>
          <thead>
            <tr className="bg-[#F1F5F9] text-[12px] font-semibold text-adcms-ink">
              <th scope="col" className="whitespace-nowrap rounded-l-lg px-3 py-1.5">
                Time
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-1.5">
                Patient ID
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-1.5">
                Patient Name
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-1.5">
                Branch
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-1.5">
                Dentist
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-1.5">
                Service
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-1.5">
                Status
              </th>
              <th scope="col" className="rounded-r-lg px-2 py-1.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {previewAppointments.map((appointment) => (
              <tr
                key={appointment.patientId}
                className="border-b border-adcms-line/70 last:border-0"
              >
                <td className="whitespace-nowrap px-3 py-1.5 font-medium text-adcms-muted">
                  {appointment.time}
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-adcms-ink">
                  {appointment.patientId}
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 font-semibold text-adcms-ink">
                  {appointment.patient}
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-adcms-muted">
                  {appointment.branch}
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-adcms-muted">
                  {appointment.dentist}
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-adcms-muted">
                  {appointment.service}
                </td>
                <td className="px-3 py-1.5">
                  <StatusBadge tone={appointment.tone}>{appointment.status}</StatusBadge>
                </td>
                <td className="px-2 py-1.5 text-right">
                  <button
                    type="button"
                    className="rounded-md p-1 text-adcms-muted opacity-50"
                    aria-label={`Actions for ${appointment.patient}`}
                    aria-disabled="true"
                    disabled
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
