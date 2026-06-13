/** Affiche le message Supabase / PostgREST (pas instanceof Error). */
export function formatQueryError(error: unknown): string {
  if (error == null) return 'Erreur inconnue';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;

  if (typeof error === 'object' && 'message' in error) {
    const e = error as {
      message?: string;
      code?: string;
      details?: string;
      hint?: string;
    };
    const parts: string[] = [];
    if (e.message) parts.push(e.message);
    if (e.code) parts.push(`code=${e.code}`);
    if (e.details) parts.push(`details=${e.details}`);
    if (e.hint) parts.push(`hint=${e.hint}`);
    if (parts.length > 0) return parts.join(' — ');
  }

  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}
