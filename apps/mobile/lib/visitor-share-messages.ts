/**
 * Messages + URLs de partage visiteur (purs — sans react-native).
 * Deep link = même path Expo Router que buildVenueExplorerUrl.
 */
import { whatsappBold } from './invora-official-code';
import { venueDiscoveryKey } from './venue-discovery-key';

const PRIVATE_SHARE_HOST =
  /localhost|127\.0\.0\.1|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+/i;

function stripShareBase(raw: string): string {
  return raw.trim().replace(/\/$/, '');
}

/** Hôte HTTPS public — jamais IP LAN / localhost (WhatsApp ne peut pas les ouvrir). */
export function isPublicHttpsShareBase(url: string): boolean {
  const trimmed = stripShareBase(url);
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    return parsed.protocol === 'https:' && !PRIVATE_SHARE_HOST.test(parsed.hostname);
  } catch {
    return false;
  }
}

/**
 * Base des liens « Viens avec moi ».
 * APP_URL HTTPS → sinon PUBLIC_CLAIM_URL HTTPS → vide (deep link invora://).
 */
export function resolvePublicShareBase(appUrl: string, claimUrl: string): string {
  const app = stripShareBase(appUrl);
  if (isPublicHttpsShareBase(app)) return app;
  const claim = stripShareBase(claimUrl);
  if (isPublicHttpsShareBase(claim)) return claim;
  return '';
}

export type VisitorShareVenueInput = {
  eventId: string;
  title: string;
  address?: string | null;
  city?: string | null;
  slug?: string | null;
  discoveryCode?: string | null;
};

export type VisitorShareEventInput = {
  eventId: string;
  title: string;
  location?: string | null;
  dateLabel?: string | null;
  /** ISO starts_at — formaté si dateLabel absent */
  startsAt?: string | null;
  /** Nom affiché de la personne qui partage « Viens avec moi ». */
  fromName?: string | null;
  slug?: string | null;
  discoveryCode?: string | null;
};

function publicWebBase(): string {
  const configured = process.env.EXPO_PUBLIC_PUBLIC_CLAIM_URL || '';
  const claim = /invora-claim\.vercel\.app|my-invitation-pass-main\.vercel\.app/i.test(configured)
    ? ''
    : configured;
  return (
    resolvePublicShareBase(claim, 'https://invoravenue.com') || 'https://invoravenue.com'
  );
}

export type VisitorComeOptions = {
  comeWithMe?: boolean;
  /** Prénom + nom de l’invitant (affichage, pas un secret). */
  fromName?: string | null;
  /** Slug vitrine — utilisé dans l’URL si pas de code LIEU. */
  slug?: string | null;
  /** Code LIEU-XXXXXX — prioritaire dans l’URL. */
  discoveryCode?: string | null;
};

/** URL publique découverte (pas claim, pas ticket, pas QR). */
export function buildVisitorDiscoveryUrl(
  eventId: string,
  options?: VisitorComeOptions,
): string {
  const key = venueDiscoveryKey({
    eventId,
    slug: options?.slug,
    discoveryCode: options?.discoveryCode,
  });
  const path = `/explorer/etablissement/${encodeURIComponent(key)}`;
  const base = publicWebBase();
  const url = base ? `${base}${path}` : `invora:/${path}`;
  if (!options?.comeWithMe) return url;
  const q = ['come=1'];
  const from = options.fromName?.trim();
  if (from) q.push(`from=${encodeURIComponent(from)}`);
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}${q.join('&')}`;
}

export function formatVisitorShareDate(startsAt?: string | null): string | null {
  if (!startsAt?.trim()) return null;
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function placeLine(parts: Array<string | null | undefined>): string | null {
  const line = parts.map((p) => p?.trim()).filter(Boolean).join(' · ');
  return line || null;
}

/** Message partage établissement (public). */
export function buildVenueShareMessage(input: VisitorShareVenueInput): string {
  const link = buildVisitorDiscoveryUrl(input.eventId, {
    slug: input.slug,
    discoveryCode: input.discoveryCode,
  });
  const place = placeLine([input.address, input.city]);
  const code = input.discoveryCode?.trim();
  const lines = [`INVORA — ${input.title.trim()}`, '', input.title.trim()];
  if (code) lines.push(`Code : ${whatsappBold(code.toUpperCase())}`);
  if (place) lines.push(place);
  lines.push('', 'Découvrir sur INVORA :', link);
  return lines.join('\n');
}

/** Message partage événement (public). */
export function buildEventShareMessage(input: VisitorShareEventInput): string {
  const link = buildVisitorDiscoveryUrl(input.eventId, {
    slug: input.slug,
    discoveryCode: input.discoveryCode,
  });
  const date = input.dateLabel?.trim() || formatVisitorShareDate(input.startsAt);
  const place = input.location?.trim() || null;
  const code = input.discoveryCode?.trim();
  const lines = [`🎟️ ${input.title.trim()}`, ''];
  if (code) lines.push(`Code : ${whatsappBold(code.toUpperCase())}`);
  if (place) lines.push(`📍 ${place}`);
  if (date) lines.push(`📅 ${date}`);
  if (place || date || code) lines.push('');
  lines.push('Découvre-le sur INVORA :', link);
  return lines.join('\n');
}

export const COME_WITH_ME_AFTER_SHARE =
  'Lien envoyé. Ton ami ouvre la vitrine et prend son propre billet. Ton QR reste privé.';

export const COME_WITH_ME_NEEDS_APP =
  'Le destinataire doit avoir INVORA pour ouvrir le lien.';

export function comeWithMeNeedsInstalledApp(): boolean {
  return !isPublicHttpsShareBase(publicWebBase());
}

/** Invitation sociale — aucun billet / QR / token. */
export function buildComeWithMeMessage(input: VisitorShareEventInput): string {
  const fromName = input.fromName?.trim() || '';
  const link = buildVisitorDiscoveryUrl(input.eventId, {
    comeWithMe: true,
    fromName: fromName || null,
    slug: input.slug,
    discoveryCode: input.discoveryCode,
  });
  const date = input.dateLabel?.trim() || formatVisitorShareDate(input.startsAt);
  const place = input.location?.trim() || null;
  const code = input.discoveryCode?.trim();
  const who = fromName || 'Un ami';
  const lines = [`🎟️ ${who} t’invite à ${input.title.trim()}`, ''];
  if (code) lines.push(`Code : ${whatsappBold(code.toUpperCase())}`);
  if (place) lines.push(`📍 ${place}`);
  if (date) lines.push(`📅 ${date}`);
  if (place || date || code) lines.push('');
  lines.push('Je l’ai trouvé sur INVORA 👀', '', link);
  return lines.join('\n');
}

/**
 * Garde-fou : refuse de partager un message contenant des secrets Wallet.
 * Retourne true si le message est sûr.
 */
export function assertPublicShareMessage(
  message: string,
  forbidden: Array<string | null | undefined>,
): boolean {
  const lower = message.toLowerCase();
  for (const raw of forbidden) {
    const token = raw?.trim();
    if (!token || token.length < 4) continue;
    if (lower.includes(token.toLowerCase())) return false;
  }
  if (/secureLink|accessCode|qrCode|public_token/i.test(message)) return false;
  return true;
}
