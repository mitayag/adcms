import {
  APP_NAME,
  APP_SHORT_NAME,
  APP_STAGE,
  APP_VERSION,
  APP_VERSION_TARGET,
  CLINIC_NAME,
  CLINIC_PRACTITIONER,
  CLINIC_TAGLINE,
  DEFAULT_CURRENCY,
  DEFAULT_TIMEZONE,
} from '@adcms/shared';

/**
 * Browser-safe configuration.
 *
 * This module must never read server environment variables. It may be imported
 * by client components and bundled into the browser.
 */
export const publicConfig = Object.freeze({
  appName: APP_NAME,
  appShortName: APP_SHORT_NAME,
  appVersion: APP_VERSION,
  appStage: APP_STAGE,
  targetRelease: APP_VERSION_TARGET,
  clinicName: CLINIC_NAME,
  clinicTagline: CLINIC_TAGLINE,
  clinicPractitioner: CLINIC_PRACTITIONER,
  timezone: DEFAULT_TIMEZONE,
  currency: DEFAULT_CURRENCY,
});

export type PublicConfig = typeof publicConfig;
