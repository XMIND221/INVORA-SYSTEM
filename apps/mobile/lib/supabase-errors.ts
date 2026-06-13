export function getPostgrestCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error && 'code' in error) {
    const code = (error as { code?: string }).code;
    return code ? String(code) : undefined;
  }
  return undefined;
}

export function getSupabaseMessage(error: unknown): string {
  if (error == null) return '';
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  if (typeof error === 'object' && 'message' in error) {
    return String((error as { message?: string }).message ?? '');
  }
  return '';
}

export function isRpcMissing(error: unknown): boolean {
  const code = getPostgrestCode(error);
  const msg = getSupabaseMessage(error).toLowerCase();
  return code === 'PGRST202' || msg.includes('could not find the function');
}
