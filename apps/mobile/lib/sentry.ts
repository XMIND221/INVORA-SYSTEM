type SentryLike = {
  captureException: (error: unknown) => void;
  init: (options: Record<string, unknown>) => void;
};

let sentry: SentryLike | null = null;

export function initSentryMobile(dsn?: string): void {
  let extraDsn = '';
  let appVersion: string | undefined;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Constants = require('expo-constants').default as {
      expoConfig?: { extra?: Record<string, string>; version?: string };
    };
    extraDsn = Constants.expoConfig?.extra?.EXPO_PUBLIC_SENTRY_DSN?.trim() || '';
    appVersion = Constants.expoConfig?.version;
  } catch {
    extraDsn = '';
  }
  const resolved = dsn?.trim() || extraDsn;
  if (!resolved || sentry) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sentry = require('@sentry/react-native') as SentryLike;
    Sentry.init({
      dsn: resolved,
      enableInExpoDevelopment: false,
      environment: typeof __DEV__ !== 'undefined' && __DEV__ ? 'development' : 'production',
      release: appVersion,
      tracesSampleRate: 0.1,
    });
    sentry = Sentry;
  } catch {
    /* Package absent ou DSN invalide — observabilité désactivée */
  }
}

export function captureException(error: unknown): void {
  if (sentry) {
    sentry.captureException(error);
    return;
  }
  console.error('[sentry-fallback]', error);
}
