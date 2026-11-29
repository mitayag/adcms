import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'quick';

const variants: Record<Variant, string> = {
  primary: 'bg-adcms-teal text-white hover:bg-adcms-teal-dark focus-visible:outline-adcms-teal',
  secondary:
    'border border-adcms-line bg-white text-adcms-ink hover:bg-adcms-header focus-visible:outline-adcms-teal',
  ghost:
    'text-adcms-muted hover:bg-adcms-header hover:text-adcms-ink focus-visible:outline-adcms-teal',
  quick: 'bg-[#DFF3F7] text-adcms-ink hover:bg-[#CFEFF3] focus-visible:outline-adcms-teal',
};

export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
