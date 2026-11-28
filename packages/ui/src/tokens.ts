/** Brand palette from the approved Stage 0 branding guidelines. */
export const brandColors = Object.freeze({
  navy: '#0B1085',
  turquoise: '#62E9D8',
  green: '#19CB0D',
  magenta: '#FF0090',
  lightGray: '#F5F7FA',
  white: '#FFFFFF',
});

/** Semantic colors chosen for accessible text and UI contrast. */
export const semanticColors = Object.freeze({
  textPrimary: '#0B1085',
  textMuted: '#4A5568',
  textOnBrand: '#FFFFFF',
  actionPrimary: '#0B1085',
  actionPrimaryHover: '#080C6B',
  focusRing: '#0B1085',
  successText: '#0F7A08',
  successAccent: '#19CB0D',
  warningText: '#8A5A00',
  dangerText: '#B00020',
  infoText: '#0B5FA5',
});

export const spacing = Object.freeze({
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  xxl: '3rem',
});

export const radii = Object.freeze({
  sm: '0.375rem',
  md: '0.5rem',
  lg: '0.75rem',
  full: '9999px',
});

export type BadgeTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger';
