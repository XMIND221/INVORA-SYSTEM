/** Branding postes scanner — établissement = FAL, événement orga = SEC. */

export type ScannerTerrainVariant = 'venue' | 'event';

export const SCANNER_BRAND = {
  venue: {
    id: 'fal' as const,
    postPrefix: 'FALCON',
    codePrefix: 'INV-FAL',
    agentNoun: 'agent FALCON',
    shareTitle: 'INVORA FALCON',
    codeHint: 'INV-FAL',
    placeholder: 'INV-FAL-…',
  },
  event: {
    id: 'sec' as const,
    postPrefix: 'Sécurité',
    codePrefix: 'INV-SEC',
    agentNoun: 'agent Sécurité',
    shareTitle: 'INVORA Sécurité',
    codeHint: 'INV-SEC',
    placeholder: 'INV-SEC-XXXX-XXXX',
  },
} as const;

/** Nombre de postes FALCON proposés côté établissement. */
export const FALCON_POST_COUNT = 5;

export function falconPostCode(index1: number): string {
  return `fal-${String(Math.max(1, index1)).padStart(2, '0')}`;
}

export function falconPostLabel(index1: number): string {
  return `FALCON-${String(Math.max(1, index1)).padStart(2, '0')}`;
}

/** Déduit la variante depuis un code agent (INV-FAL / INV-SEC). */
export function scannerVariantFromCode(code: string | null | undefined): ScannerTerrainVariant {
  const c = (code ?? '').trim().toUpperCase();
  if (c.startsWith('INV-FAL') || c.startsWith('FALCON') || c.startsWith('FAL-')) return 'venue';
  return 'event';
}
