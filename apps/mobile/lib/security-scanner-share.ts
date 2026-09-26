import { SCANNER_BRAND, scannerVariantFromCode, type ScannerTerrainVariant } from '@/lib/scanner-post-branding';

/** Message WhatsApp guide pour un agent scanner (SEC événement / FAL établissement). */
export function securityScannerWhatsAppMessage(input: {
  agentName?: string;
  missionLabel: string;
  eventTitle?: string;
  jourJCode: string;
  variant?: ScannerTerrainVariant;
}): string {
  const variant = input.variant ?? scannerVariantFromCode(input.jourJCode);
  const brand = SCANNER_BRAND[variant];
  const who = input.agentName?.trim() || (variant === 'venue' ? 'Agent FALCON' : 'Agent');
  const event = input.eventTitle?.trim() ? ` · ${input.eventTitle.trim()}` : '';
  return (
    `${brand.shareTitle}${event}\n` +
    `${who} — poste ${input.missionLabel}\n\n` +
    `Votre code scanner : ${input.jourJCode}\n\n` +
    `Comment scanner (sans compte) :\n` +
    `1. Ouvrez INVORA\n` +
    `2. Ouvrez le lien Scanner reçu, ou allez dans Scanner public\n` +
    `3. Entrez ce code ${brand.codeHint}\n` +
    `4. Vous accédez à l’espace scanner\n\n` +
    `Sans ce code, le scan reste impossible.\n` +
    (variant === 'venue'
      ? `L’établissement peut activer ou couper votre scanner à tout moment.`
      : `L’organisateur peut activer ou couper votre scanner à tout moment.`)
  );
}

export function securityScannerPublicLink(jourJCode: string): string {
  return `invora://public/scanner?code=${encodeURIComponent(jourJCode.trim())}`;
}
