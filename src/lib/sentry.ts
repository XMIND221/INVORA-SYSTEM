type SentryLike = {
  captureException: (error: unknown) => void;
  init: (options: Record<string, unknown>) => void;
};

let sentry: SentryLike | null = null;

export function initSentryWeb(dsn?: string): void {
  if (!dsn || sentry) return;
  void import('@sentry/react')
    .then((Sentry) => {
      Sentry.init({ dsn, environment: import.meta.env.VITE_APP_ENV });
      sentry = Sentry;
    })
    .catch(() => {
      /* @sentry/react optional */
    });
}

export function captureException(error: unknown): void {
  if (sentry) {
    sentry.captureException(error);
    return;
  }
  console.error('[sentry-fallback]', error);
}
