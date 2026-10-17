/** Journal technique sans secret. */
export function sanitizeLogText(value: unknown): string {
  return String(value ?? '')
    .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[jwt]')
    .replace(/EAA[A-Za-z0-9]+/g, '[token]')
    .replace(/sbp_[A-Za-z0-9]+/g, '[sbp]')
    .slice(0, 400);
}

export function logFunctionError(fn: string, err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[${fn}]`, sanitizeLogText(message));
}
