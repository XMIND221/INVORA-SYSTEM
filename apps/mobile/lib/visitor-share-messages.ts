/**
 * Messages + URLs de partage visiteur (purs — sans react-native).
 * Deep link = même path Expo Router que buildVenueExplorerUrl.
 */

export type VisitorShareVenueInput = {
  eventId: string;
  title: string;
  address?: string | null;
  city?: string | null;
};

export type VisitorShareEventInput = {
  eventId: string;
  title: string;
  location?: string | null;
  dateLabel?: string | null;
  /** ISO starts_at — formaté si dateLabel absent */
  startsAt?: string | null;
};

function publicWebBase(): string {
  const fromProcess = (process.env.EXPO_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
  return fromProcess;
}

/** URL publique découverte (pas claim, pas ticket, pas QR). */
export function buildVisitorDiscoveryUrl(eventId: string, options?: { comeWithMe?: boolean }): string {
  const path = `/explorer/etablissement/${encodeURIComponent(eventId)}`;
  const base = publicWebBase();
  const url = base ? `${base}${path}` : `invora:/${path}`;
  if (!options?.comeWithMe) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}come=1`;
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
  const link = buildVisitorDiscoveryUrl(input.eventId);
  const place = placeLine([input.address, input.city]);
  const lines = [`INVORA — ${input.title.trim()}`, '', input.title.trim()];
  if (place) lines.push(place);
  lines.push('', 'Découvrir sur INVORA :', link);
  return lines.join('\n');
}

/** Message partage événement (public). */
export function buildEventShareMessage(input: VisitorShareEventInput): string {
  const link = buildVisitorDiscoveryUrl(input.eventId);
  const date = input.dateLabel?.trim() || formatVisitorShareDate(input.startsAt);
  const place = input.location?.trim() || null;
  const lines = [`🎟️ ${input.title.trim()}`, ''];
  if (place) lines.push(`📍 ${place}`);
  if (date) lines.push(`📅 ${date}`);
  if (place || date) lines.push('');
  lines.push('Découvre-le sur INVORA :', link);
  return lines.join('\n');
}

/** Invitation sociale — aucun billet / QR / token. */
export function buildComeWithMeMessage(input: VisitorShareEventInput): string {
  const link = buildVisitorDiscoveryUrl(input.eventId, { comeWithMe: true });
  const date = input.dateLabel?.trim() || formatVisitorShareDate(input.startsAt);
  const place = input.location?.trim() || null;
  const lines = [`🎟️ Viens avec moi à ${input.title.trim()} !`, ''];
  if (place) lines.push(`📍 ${place}`);
  if (date) lines.push(`📅 ${date}`);
  if (place || date) lines.push('');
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
