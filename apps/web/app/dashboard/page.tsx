import type { Metadata } from 'next';
import { KpiGrid } from '../../components/dashboard/kpi-grid';
import { AppointmentsTable } from '../../components/dashboard/appointments-table';
import { QuickActions } from '../../components/dashboard/quick-actions';
import { PendingReservations } from '../../components/dashboard/pending-reservations';
import { WeeklyAppointmentsChart } from '../../components/dashboard/weekly-appointments-chart';

export const metadata: Metadata = {
  title: 'Dashboard | ADCMS',
  description: 'Approved ADCMS dashboard design baseline preview.',
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-adcms-ink">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-adcms-muted">
            Clinic operations overview and key statistics.
          </p>
        </div>
        <span
          className="inline-flex items-center rounded-full bg-[#DFF3F7] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#066F73]"
          title="The data shown is synthetic illustrative data, not operational clinic records."
        >
          UI Design Baseline v1.0 · Synthetic preview
        </span>
      </div>

      <div className="mt-4">
        <KpiGrid />
      </div>

      <div className="mt-4 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,2.65fr)_minmax(320px,1fr)]">
        <AppointmentsTable />
        <QuickActions />
      </div>

      <div className="mt-4 grid min-w-0 gap-5 lg:grid-cols-2">
        <PendingReservations />
        <WeeklyAppointmentsChart />
      </div>

      <footer className="mt-4 flex flex-col gap-2 border-t border-adcms-line pt-3 text-xs text-adcms-muted sm:flex-row sm:items-center sm:justify-between">
        <span>Alejandrino Dental Clinic Management System (ADCMS)</span>
        <span>
          UI Design Baseline v1.0 · Illustrative synthetic data · Backend modules not implemented
        </span>
      </footer>
    </>
  );
}
