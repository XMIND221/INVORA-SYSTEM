export class FetchTimeoutError extends Error {
  constructor(message = 'request_timeout') {
    super(message);
    this.name = 'FetchTimeoutError';
  }
}

/** Race fiable — ne jamais laisser une promesse pendre indéfiniment. */
export function withFetchTimeout<T>(promise: PromiseLike<T>, ms = 15_000): Promise<T> {
  return Promise.race([
    Promise.resolve(promise),
    new Promise<T>((_, reject) => {
      window.setTimeout(() => reject(new FetchTimeoutError()), ms);
    }),
  ]);
}

export function fetchTimeoutMessage(err: unknown): string {
  if (err instanceof FetchTimeoutError) {
    return 'Délai dépassé — vérifiez votre connexion et la configuration Supabase (.env).';
  }
  return err instanceof Error ? err.message : 'Erreur réseau';
}
