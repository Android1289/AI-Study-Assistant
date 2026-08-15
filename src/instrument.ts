// Sentry MUST be initialized before any other module is imported.
// This file is required as the very first line of src/main.ts.
//
// NestJS's ConfigModule normally loads .env into process.env, but it hasn't
// run yet at this point in the boot sequence — so we load .env manually
// here first, just for Sentry's sake.
import * as dotenv from 'dotenv';
dotenv.config();

import * as Sentry from '@sentry/nestjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.SENTRY_ENVIRONMENT || 'development',
  debug: true, // TEMPORARY — remove once you've confirmed events are sending.
  tracesSampleRate: process.env.SENTRY_TRACES_SAMPLE_RATE
    ? parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE)
    : 1.0,
  enabled: !!process.env.SENTRY_DSN,
});