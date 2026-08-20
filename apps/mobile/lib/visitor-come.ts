/** Consomme le paramètre de partage « Viens avec moi » (stateless). */
export function isComeWithMeParam(come: string | string[] | undefined | null): boolean {
  const raw = Array.isArray(come) ? come[0] : come;
  if (!raw) return false;
  const v = String(raw).trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes';
}
