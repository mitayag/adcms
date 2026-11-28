import type { CSSProperties, ReactNode } from 'react';
import { radii, semanticColors, spacing, type BadgeTone } from './tokens';

const toneStyles: Record<BadgeTone, CSSProperties> = {
  neutral: { color: semanticColors.textMuted, backgroundColor: '#EEF1F6', borderColor: '#D7DDE8' },
  success: {
    color: semanticColors.successText,
    backgroundColor: '#EAF8E8',
    borderColor: '#BFE9B9',
  },
  info: { color: semanticColors.infoText, backgroundColor: '#E8F2FB', borderColor: '#B9D8F2' },
  warning: {
    color: semanticColors.warningText,
    backgroundColor: '#FFF4DE',
    borderColor: '#F0D59A',
  },
  danger: { color: semanticColors.dangerText, backgroundColor: '#FDECEF', borderColor: '#F3B9C4' },
};

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

/**
 * Minimal status badge. Status must also be conveyed by text, never by color
 * alone; the label is always visible.
 */
export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: spacing.xs,
        padding: `${spacing.xs} ${spacing.sm}`,
        borderRadius: radii.full,
        border: '1px solid',
        fontSize: '0.75rem',
        fontWeight: 600,
        lineHeight: 1.25,
        ...toneStyles[tone],
      }}
    >
      {children}
    </span>
  );
}
