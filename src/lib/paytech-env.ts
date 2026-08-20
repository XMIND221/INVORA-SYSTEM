export function isPaytechTestMode(): boolean {
  const env = import.meta.env.VITE_PAYTECH_ENV ?? 'test';
  return String(env).toLowerCase() !== 'prod';
}
