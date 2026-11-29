import type { HTMLAttributes } from 'react';
import { dashboardTokens } from '@adcms/ui';
import { cn } from '../../lib/cn';

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('min-w-0 w-full border', className)}
      style={{
        backgroundColor: dashboardTokens.page.card,
        borderColor: dashboardTokens.page.border,
        borderRadius: dashboardTokens.layout.cardRadius,
        boxShadow: dashboardTokens.shadow.card,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
