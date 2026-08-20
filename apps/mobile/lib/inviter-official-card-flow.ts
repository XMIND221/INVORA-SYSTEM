import { buildShareableClaimUrl } from '@/lib/public-claim-url';

/**
 * Parcours INVITER V1 — distribution & réclamation d'accès
 *
 * 1. L'organisateur enregistre les participants.
 * 2. INVORA génère la Mother Card officielle + code secret événement.
 * 3. « Distribuer » envoie Mother Card + lien sécurisé + code secret (jamais la carte nominative).
 * 4. L'invité ouvre le lien → code secret → numéro WhatsApp → carte nominative.
 */

export const INVITER_CLAIM_FLOW_STEPS = [
  'Configurer les accès',
  'Enregistrer les invités',
  'Distribuer la Mother Card + lien + code secret',
  'L\'invité ouvre le lien · saisit le code secret',
  'Numéro WhatsApp · carte d\'accès nominative générée',
] as const;

/** Lien sécurisé sur la Mother Card — même URL pour tous les invités d'un événement. */
export function buildOfficialCardClaimUrl(eventId: string, eventSlug?: string): string {
  return buildShareableClaimUrl(eventId, eventSlug);
}

export function buildOfficialCardQrPayload(eventId: string, eventSlug?: string): string {
  return buildOfficialCardClaimUrl(eventId, eventSlug);
}

export function inviterOfficialCardDistributionHint(): string {
  return 'Distribuez la Mother Card, puis le message avec le code secret et le lien de récupération.';
}

export const INVITER_DISTRIBUTION_INSTRUCTION =
  'Ouvrez le lien, saisissez le code secret reçu, puis votre numéro WhatsApp d\'inscription.';

/** Message WhatsApp — code en bloc monospace (sélection / copie facile) + lien cliquable. */
export function buildPremiumWhatsAppClaimMessage(input: {
  claimUrl: string;
  claimSecret: string;
}): string {
  const claimUrl = input.claimUrl.trim();
  const secret = input.claimSecret.trim().toUpperCase();
  const linked = appendClaimSecretToUrl(claimUrl, secret);
  /** Bloc ``` … ``` = monospace WhatsApp, plus simple à toucher et copier. */
  const secretBlock = secret ? ['```', secret, '```'].join('\n') : '—';
  return [
    '🎟 Votre accès INVORA est disponible',
    '',
    '🔑 Code secret — touchez le code pour le sélectionner et le copier :',
    secretBlock,
    '',
    '🔗 Récupérer votre carte (lien avec code) :',
    linked,
    '',
    '⚠️ Utilisez le numéro WhatsApp associé à votre invitation.',
  ].join('\n');
}

/** Ajoute `?code=` / `&code=` pour préremplir le secret à l’ouverture du lien. */
export function appendClaimSecretToUrl(claimUrl: string, secret: string): string {
  const url = claimUrl.trim();
  const code = secret.trim();
  if (!url || !code) return url;
  try {
    const u = new URL(url);
    u.searchParams.set('code', code);
    return u.toString();
  } catch {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}code=${encodeURIComponent(code)}`;
  }
}

/** @deprecated Utiliser buildPremiumWhatsAppClaimMessage */
export function buildOfficialCardGuestMessage(input: {
  guestName: string;
  eventTitle: string;
  accessLabel: string;
  claimUrl: string;
  claimSecret: string;
}): string {
  void input.guestName;
  void input.eventTitle;
  void input.accessLabel;
  return buildPremiumWhatsAppClaimMessage({
    claimUrl: input.claimUrl,
    claimSecret: input.claimSecret,
  });
}

/** @deprecated Utiliser buildPremiumWhatsAppClaimMessage */
export function buildOfficialCardBulkMessage(input: {
  eventTitle: string;
  claimUrl: string;
  claimSecret: string;
  recipientCount: number;
}): string {
  void input.eventTitle;
  void input.recipientCount;
  return buildPremiumWhatsAppClaimMessage({
    claimUrl: input.claimUrl,
    claimSecret: input.claimSecret,
  });
}

export function guestClaimStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: 'À distribuer',
    sent: 'Invitation envoyée',
    distributed: 'Distribuée',
    opened: 'Lien ouvert',
    claimed: 'Carte récupérée',
    downloaded: 'Carte téléchargée',
    scanned: 'Présent Jour J',
    active: 'Actif',
  };
  return map[status] ?? status;
}
