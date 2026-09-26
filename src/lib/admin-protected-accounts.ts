/**
 * Comptes que l’admin ne peut pas suspendre, supprimer ni ajuster (crédits).
 * Liste via VITE_ADMIN_PROTECTED_EMAILS (CSV). Défaut : compte test produit.
 */
function parseCsv(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function protectedAdminEmails(): string[] {
  const fromEnv = parseCsv(import.meta.env.VITE_ADMIN_PROTECTED_EMAILS as string | undefined);
  if (fromEnv.length > 0) return fromEnv;
  return ['invoratest@1.com'];
}

export function protectedAdminUserIds(): string[] {
  return parseCsv(import.meta.env.VITE_ADMIN_PROTECTED_USER_IDS as string | undefined);
}

export function isProtectedAdminAccount(input: {
  email?: string | null;
  userId?: string | null;
}): boolean {
  const email = input.email?.trim().toLowerCase();
  if (email && protectedAdminEmails().includes(email)) return true;
  const id = input.userId?.trim().toLowerCase();
  if (id && protectedAdminUserIds().includes(id)) return true;
  return false;
}

export const PROTECTED_ACCOUNT_MESSAGE =
  'Compte test protégé — suspension, suppression et ajustement de crédits interdits.';
