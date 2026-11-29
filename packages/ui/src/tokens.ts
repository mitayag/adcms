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

/** Approved ADCMS UI Design Baseline v1.0 dashboard tokens. */
export const dashboardTokens = Object.freeze({
  sidebar: {
    background: '#0E2336',
    backgroundDeep: '#0A1B2A',
    foreground: '#E8F0F6',
    muted: '#9FB0C0',
    sectionLabel: '#B7C4D1',
    activeBackground: '#078F8F',
    activeGradientFrom: '#0B9B99',
    activeGradientTo: '#067F80',
    hover: '#123049',
  },
  page: {
    background: '#FAFBFD',
    headerBackground: '#F0F5F9',
    card: '#FFFFFF',
    cardTint: '#F7FCFD',
    border: '#E2E8F0',
    borderSoft: '#EAF1F4',
    text: '#0B1F33',
    textMuted: '#64748B',
  },
  accent: {
    teal: '#078F8F',
    tealDark: '#066F73',
    tealSoft: '#DFF3F7',
    tealSoftStrong: '#CFEFF3',
    chart: '#329E98',
    chartGrid: '#E6EDF3',
  },
  kpi: {
    teal: '#E1FAFB',
    orange: '#FEF3C7',
    blue: '#E0F2FE',
    green: '#DCFCE7',
    pink: '#FCE7F3',
    purple: '#EDE9FE',
  },
  status: {
    successBg: '#DCFCE7',
    successText: '#166534',
    warningBg: '#FEF3C7',
    warningText: '#92400E',
    infoBg: '#DBEAFE',
    infoText: '#1E40AF',
    purpleBg: '#EDE9FE',
    purpleText: '#5B21B6',
    neutralBg: '#F1F5F9',
    neutralText: '#475569',
    dangerBg: '#FEE2E2',
    dangerText: '#991B1B',
  },
  layout: {
    sidebarWidth: '300px',
    sidebarWidthNarrow: '264px',
    headerHeight: '66px',
    pagePadding: '32px',
    contentMaxWidth: '1672px',
    kpiCardMinHeight: '136px',
    cardRadius: '16px',
    controlRadius: '10px',
    chipRadius: '9999px',
  },
  shadow: {
    card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.05)',
    sidebar: '8px 0 24px rgba(15, 23, 42, 0.12)',
  },
  typography: {
    fontFamily: "'Poppins', ui-sans-serif, system-ui, sans-serif",
    pageTitle: '2rem',
    pageSubtitle: '0.875rem',
    sectionTitle: '1.125rem',
    cardTitle: '0.875rem',
    kpiValue: '2rem',
    body: '0.875rem',
    table: '0.8125rem',
    nav: '0.9375rem',
  },
});

export type DashboardStatusTone = 'success' | 'warning' | 'info' | 'purple' | 'neutral' | 'danger';

export const dashboardStatusStyles: Record<
  DashboardStatusTone,
  { background: string; color: string }
> = {
  success: {
    background: dashboardTokens.status.successBg,
    color: dashboardTokens.status.successText,
  },
  warning: {
    background: dashboardTokens.status.warningBg,
    color: dashboardTokens.status.warningText,
  },
  info: { background: dashboardTokens.status.infoBg, color: dashboardTokens.status.infoText },
  purple: { background: dashboardTokens.status.purpleBg, color: dashboardTokens.status.purpleText },
  neutral: {
    background: dashboardTokens.status.neutralBg,
    color: dashboardTokens.status.neutralText,
  },
  danger: { background: dashboardTokens.status.dangerBg, color: dashboardTokens.status.dangerText },
};
