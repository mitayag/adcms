import { describe, expect, it } from 'vitest';
import { Badge } from './badge';
import { brandColors, dashboardTokens, radii, semanticColors, spacing } from './tokens';

describe('@adcms/ui tokens', () => {
  it('preserves the approved brand palette', () => {
    expect(brandColors.navy).toBe('#0B1085');
    expect(brandColors.turquoise).toBe('#62E9D8');
    expect(brandColors.green).toBe('#19CB0D');
    expect(brandColors.magenta).toBe('#FF0090');
    expect(brandColors.lightGray).toBe('#F5F7FA');
    expect(brandColors.white).toBe('#FFFFFF');
  });

  it('exposes spacing, radii and semantic tokens', () => {
    expect(spacing.md).toBe('1rem');
    expect(radii.full).toBe('9999px');
    expect(semanticColors.dangerText).toBe('#B00020');
  });

  it('exposes approved dashboard baseline tokens', () => {
    expect(dashboardTokens.sidebar.background).toBe('#0E2336');
    expect(dashboardTokens.accent.teal).toBe('#078F8F');
    expect(dashboardTokens.page.background).toBe('#FAFBFD');
    expect(dashboardTokens.accent.chart).toBe('#329E98');
    expect(dashboardTokens.layout.sidebarWidth).toBe('300px');
  });

  it('exports a usable Badge component', () => {
    expect(typeof Badge).toBe('function');
  });
});
