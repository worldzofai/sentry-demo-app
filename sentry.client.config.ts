import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || "https://your-dsn-here@sentry.io/project-id",
  
  // Adjust this value in production, or use tracesSampler for greater control
  tracesSampleRate: 1.0,
  
  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: process.env.NODE_ENV === 'development',
  
  // Set sample rate for profiling - this is relative to tracesSampleRate
  beforeSend(event, hint) {
    // Log all errors to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 Sentry Error Captured');
      console.error('Error:', hint.originalException || hint.syntheticException);
      console.log('Event:', event);
      console.groupEnd();
    }
    return event;
  },
});
