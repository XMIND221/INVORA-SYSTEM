import { formatInvoraCode, whatsappBold } from '@/lib/invora-official-code';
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
  const code = formatInvoraCode(input.jourJCode);
  return (
    `${whatsappBold(brand.shareTitle)}${event}\n` +
    `${who} — poste ${input.missionLabel}\n\n` +
    `Votre code scanner :\n${whatsappBold(code)}\n\n` +
    `Comment scanner (sans inscription) :\n` +
    `1. Téléchargez l’app INVORA\n` +
    `2. Ouvrez « Scanner » (ou le lien reçu)\n` +
    `3. Entrez le code ${whatsappBold(code)}\n` +
    `4. Seule l’interface de scan s’ouvre\n\n` +
    `Sans ce code, le scan reste impossible.\n` +
    (variant === 'venue'
      ? `L’établissement peut activer ou couper votre scanner à tout moment.`
      : `L’organisateur peut activer ou couper votre scanner à tout moment.`)
  );
}

export function securityScannerPublicLink(jourJCode: string): string {
  return `invora://public/scanner?code=${encodeURIComponent(jourJCode.trim())}`;
}
