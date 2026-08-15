// Sentry MUST be initialized before any other module is imported.
// This file is required as the very first line of src/main.ts.
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.SENTRY_ENVIRONMENT || 'development',
  tracesSampleRate: process.env.SENTRY_TRACES_SAMPLE_RATE
    ? parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE)
    : 1.0,
  // Avoid sending events at all when no DSN is configured (e.g. local dev
  // without a Sentry project yet) so the app doesn't spam warnings.
  enabled: !!process.env.SENTRY_DSN,
});