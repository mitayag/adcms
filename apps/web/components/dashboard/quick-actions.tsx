'use client';

import { CalendarCheck, CalendarPlus, CreditCard, UserPlus, Zap } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../ui/card';
import { SectionHeader } from '../ui/section-header';

const actions = [
  { label: 'Register Patient', icon: UserPlus },
  { label: 'New Reservation', icon: CalendarPlus },
  { label: 'Book Appointment', icon: CalendarCheck },
  { label: 'Record Payment', icon: CreditCard },
];

export function QuickActions() {
  const [message, setMessage] = useState<string | null>(null);
  return (
    <Card className="p-4" aria-labelledby="quick-actions-title">
      <SectionHeader icon={<Zap className="h-6 w-6" strokeWidth={1.8} />} title="Quick Actions" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl bg-[#DFF3F7] px-2 py-4 text-center text-sm font-semibold leading-5 text-adcms-ink transition-colors hover:bg-[#CFEFF3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adcms-teal"
              onClick={() =>
                setMessage(
                  `${action.label} is a Stage 1B UI preview. The corresponding backend module is not implemented.`,
                )
              }
              aria-describedby="quick-action-note"
            >
              <Icon className="h-8 w-8 text-adcms-teal" strokeWidth={1.6} aria-hidden="true" />
              <span>{action.label}</span>
            </button>
          );
        })}
      </div>
      <p
        id="quick-action-note"
        className="mt-3 min-h-5 text-xs text-adcms-muted"
        role="status"
        aria-live="polite"
      >
        {message ?? 'Preview only — actions are not operational in Stage 1B.'}
      </p>
    </Card>
  );
}
