import { claimRefFromClaimUrl, normalizeClaimRef } from './claim-ref';
import { isVenueLieuCode, normalizeVenueLieuCode } from './venue-discovery-key';
import { isComeWithMeParam } from './visitor-come';

export type InviteEntryKind = 'organizer_claim' | 'visitor_venue' | 'referral' | 'unknown';

export type InviteEntry = {
  kind: InviteEntryKind;
  eventId?: string;
  claimRef?: string;
  referralCode?: string;
  come?: boolean;
  fromName?: string;
};

const BARE_ORGA_REF = /^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$/;

function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' ')).trim();
  } catch {
    return value.trim();
  }
}

function tryParseUrl(raw: string): URL | null {
  try {
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return new URL(raw);
    if (raw.startsWith('/')) return new URL(`https://invite.invalid${raw}`);
    return null;
  } catch {
    return null;
  }
}

function readFromName(raw: string, url: URL | null): string | undefined {
  const fromParam = url?.searchParams.get('from');
  if (fromParam?.trim()) return decodeSafe(fromParam);
  const match = raw.match(/[?&]from=([^&#]*)/i);
  if (match?.[1]) return decodeSafe(match[1]);
  return undefined;
}

function looksLikeUrl(raw: string): boolean {
  return /^https?:\/\//i.test(raw) || /^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('/');
}

/** Nom affiché de l’invitant — jamais « Quelqu’un ». */
export function inviterDisplayName(fromName?: string | null): string {
  const name = decodeSafe(fromName ?? '');
  return name || 'Un ami';
}

export function inviteComeBannerText(venueTitle: string, fromName?: string | null): string {
  return `${inviterDisplayName(fromName)} t’invite à découvrir ${venueTitle}.`;
}

/**
 * Classe un collage (lien, deep link, slug) : invitation organisateur vs lieu visiteur.
 * Un visiteur n’a pas de code secret court — la zone est le chemin.
 */
export function parseInviteEntry(raw: string): InviteEntry {
  const trimmed = raw.trim();
  if (!trimmed) return { kind: 'unknown' };

  const url = tryParseUrl(trimmed);
  const fromName = readFromName(trimmed, url);
  const come = isComeWithMeParam(url?.searchParams.get('come') ?? undefined) || /[?&]come=1(?:&|$)/i.test(trimmed);

  if (/\/i\//i.test(trimmed) || /^[a-z][a-z0-9+.-]*:\/\/i\//i.test(trimmed)) {
    const claimRef = claimRefFromClaimUrl(trimmed);
    if (claimRef) return { kind: 'organizer_claim', claimRef, fromName };
  }

  const referralCode = parseReferralCode(trimmed, url);
  if (referralCode) {
    return { kind: 'referral', referralCode, fromName };
  }

  const venueMatch =
    trimmed.match(/\/explorer\/etablissement\/([^/?#]+)/i) ||
    trimmed.match(/\/billetterie\/([^/?#]+)/i);
  if (venueMatch?.[1]) {
    return {
      kind: 'visitor_venue',
      eventId: decodeSafe(venueMatch[1]),
      come: come || undefined,
      fromName,
    };
  }

  if (come) {
    const id =
      url?.searchParams.get('eventId') ||
      url?.searchParams.get('id') ||
      undefined;
    if (id?.trim()) {
      return { kind: 'visitor_venue', eventId: decodeSafe(id), come: true, fromName };
    }
  }

  if (looksLikeUrl(trimmed)) {
    const queryRef = trimmed.match(/[?&](?:ref|r|slug)=([^&#]+)/i);
    if (queryRef?.[1]) {
      return { kind: 'organizer_claim', claimRef: normalizeClaimRef(queryRef[1]), fromName };
    }
    return { kind: 'unknown', come: come || undefined, fromName };
  }

  if (isVenueLieuCode(trimmed)) {
    return { kind: 'visitor_venue', eventId: normalizeVenueLieuCode(trimmed), come: come || undefined, fromName };
  }

  if (BARE_ORGA_REF.test(trimmed)) {
    return { kind: 'organizer_claim', claimRef: normalizeClaimRef(trimmed) };
  }

  return { kind: 'unknown' };
}

function parseReferralCode(trimmed: string, url: URL | null): string | undefined {
  if (url) {
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.hostname.toLowerCase() === 'r' && parts[0]) {
      return decodeSafe(parts[0]).toUpperCase();
    }
    const rIdx = parts.findIndex((p) => p.toLowerCase() === 'r');
    if (rIdx >= 0 && parts[rIdx + 1] && rIdx === parts.length - 2) {
      return decodeSafe(parts[rIdx + 1]!).toUpperCase();
    }
  }
  const match = trimmed.match(/(?:^|\/\/)r\/([^/?#]+)/i);
  if (match?.[1]) return decodeSafe(match[1]).toUpperCase();
  return undefined;
}

/** Route Expo Router correspondant à l’entrée parsée. */
export function inviteEntryHref(entry: InviteEntry): string | null {
  if (entry.kind === 'organizer_claim' && entry.claimRef) {
    return `/i/${encodeURIComponent(entry.claimRef)}`;
  }
  if (entry.kind === 'referral' && entry.referralCode) {
    return `/r/${encodeURIComponent(entry.referralCode)}`;
  }
  if (entry.kind === 'visitor_venue' && entry.eventId) {
    const parts = [`/(tabs)/explorer/etablissement/${encodeURIComponent(entry.eventId)}`];
    const q: string[] = [];
    if (entry.come) q.push('come=1');
    if (entry.fromName?.trim()) q.push(`from=${encodeURIComponent(entry.fromName.trim())}`);
    if (q.length) parts.push(`?${q.join('&')}`);
    return parts.join('');
  }
  return null;
}

/** Deep link natif — ouvrir la vitrine lieu dans l’app. */
export function invoraAppVenueUrl(
  eventId: string,
  options?: { come?: boolean; fromName?: string | null },
): string {
  const q: string[] = [];
  if (options?.come) q.push('come=1');
  const from = options?.fromName?.trim();
  if (from) q.push(`from=${encodeURIComponent(from)}`);
  const qs = q.length ? `?${q.join('&')}` : '';
  return `invora://explorer/etablissement/${encodeURIComponent(eventId)}${qs}`;
}
