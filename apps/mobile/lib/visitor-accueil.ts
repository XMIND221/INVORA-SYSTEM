import {
  buildSmartWalletSections,
  getSmartWalletStatus,
} from './wallet-premium';
import type { AccessPassLiveFields } from './access-identity/types';
import {
  isVenueVisitorAccess,
  venueVisitorLiveFromGuest,
  venueVisitorLiveFromWallet,
} from './venue-visitor-pass/from-wallet';
import {
  isVisitorSpaceGuestPass,
  isVisitorSpaceWalletAccess,
} from './visitor-space-access';
import type { VenueVisitorPassLive } from './venue-visitor-pass/live';
import type { VisitorShareEventInput } from './visitor-share-messages';
import type { DigitalPass } from '../types/digital-pass';
import type { WalletAccess } from '../types/wallet';

export type VisitorHomeFeatured = {
  id: string;
  eventId: string | null;
  title: string;
  support: string;
  coverUrl: string | null;
  ctaLabel: string;
  ctaRoute: string;
  statusLabel: string | null;
  qrValue: string | null;
  /** Pour « Viens avec moi » — jamais le QR / le token. */
  comeShare: VisitorShareEventInput | null;
  forbiddenSecrets: string[];
  isSimulation: boolean;
  remainingSeats: number;
  passKind: 'ticket' | 'invitation' | 'simulation';
  isVenueVisitor?: boolean;
  venueLive?: VenueVisitorPassLive | null;
  invitationLive?: AccessPassLiveFields | null;
};

function secretsOf(...values: Array<string | null | undefined>): string[] {
  return values.map((v) => v?.trim() ?? '').filter((v) => v.length >= 4);
}

export type VisitorComeVenue = {
  id: string;
  title: string;
  locationAddress?: string | null;
  city?: string | null;
  startsAt?: string | null;
};

function venueToComeShare(venue: VisitorComeVenue): VisitorShareEventInput | null {
  const id = venue.id.trim();
  const title = venue.title.trim();
  if (!id || !title) return null;
  const location =
    [venue.locationAddress, venue.city].map((p) => p?.trim()).filter(Boolean).join(' · ') || null;
  return {
    eventId: id,
    title,
    location,
    dateLabel: null,
    startsAt: venue.startsAt ?? null,
  };
}

/** Cible « Viens avec moi » : carte réelle d’abord, sinon un lieu choisi. */
export function pickVisitorComeShare(
  featured: VisitorHomeFeatured | null,
  venue?: VisitorComeVenue | null,
): VisitorShareEventInput | null {
  if (featured && !featured.isSimulation && featured.comeShare?.eventId) {
    return featured.comeShare;
  }
  if (!venue) return null;
  return venueToComeShare(venue);
}

function supportFromDate(startsAt: string | null | undefined, location?: string | null): string {
  if (!startsAt) return location?.trim() || '';
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return location?.trim() || '';
  const date = d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return [date, time, location].filter(Boolean).join(' · ');
}

export function sortGuestPassesForHome(passes: DigitalPass[]): DigitalPass[] {
  return [...passes].sort((a, b) => {
    const da = a.event.startsAt ? Date.parse(a.event.startsAt) : Infinity;
    const db = b.event.startsAt ? Date.parse(b.event.startsAt) : Infinity;
    return da - db;
  });
}

function isArchivedWallet(access: WalletAccess): boolean {
  const key = getSmartWalletStatus(access).key;
  return key === 'used' || key === 'expired' || key === 'cancelled';
}

function isArchivedGuest(pass: DigitalPass): boolean {
  return pass.status === 'used' || pass.status === 'expired' || pass.status === 'cancelled';
}

function cardFromWallet(access: WalletAccess): VisitorHomeFeatured {
  const status = getSmartWalletStatus(access);
  const tonight = status.key === 'today' || status.key === 'soon';
  const venue = isVenueVisitorAccess(access);
  return {
    id: `wallet:${access.accessId}`,
    eventId: access.eventId || null,
    title: access.eventTitle,
    support:
      [access.eventDate, access.eventLocation || access.accessTypeLabel]
        .filter(Boolean)
        .join(' · ') || access.accessTypeLabel,
    coverUrl: access.eventCoverUrl ?? null,
    ctaLabel: tonight ? 'Présenter le QR' : 'Ouvrir ma carte',
    ctaRoute: `/(tabs)/wallet/${access.accessId}`,
    statusLabel: status.label,
    qrValue: access.qrCode?.trim() || access.accessCode?.trim() || access.publicToken?.trim() || null,
    comeShare: access.eventId
      ? {
          eventId: access.eventId,
          title: access.eventTitle,
          location: access.eventLocation ?? null,
          dateLabel: access.eventDate ?? null,
          startsAt: null,
        }
      : null,
    forbiddenSecrets: secretsOf(
      access.accessCode,
      access.qrCode,
      access.secureLink,
      access.publicToken,
    ),
    isSimulation: false,
    remainingSeats: 1,
    passKind: access.passKind === 'ticket' ? 'ticket' : 'invitation',
    isVenueVisitor: venue,
    venueLive: venue ? venueVisitorLiveFromWallet(access) : null,
    invitationLive: venue
      ? null
      : {
          eventTitle: access.eventTitle,
          accessTypeLabel: access.accessTypeLabel,
          holderName: access.holderName?.trim() || 'Invité',
          holderRole: access.accessTypeLabel,
          reference: access.accessCode || access.accessId,
          dateLabel: access.eventDate || '—',
          timeLabel: '',
          location: access.eventLocation || '',
          qrValue: access.qrCode || access.accessCode || access.accessId,
        },
  };
}

function cardFromGuest(guest: DigitalPass): VisitorHomeFeatured {
  const venue = guest.sourceKind === 'ticket';
  return {
    id: `guest:${guest.passId}`,
    eventId: guest.eventId || null,
    title: guest.event.title,
    support: supportFromDate(guest.event.startsAt, guest.event.location) || guest.accessTypeLabel,
    coverUrl: guest.event.coverUrl,
    ctaLabel: 'Présenter le QR',
    ctaRoute: `/public/pass?code=${encodeURIComponent(guest.reference)}`,
    statusLabel: guest.accessTypeLabel,
    qrValue: guest.qrPayload?.trim() || guest.reference,
    comeShare: guest.eventId
      ? {
          eventId: guest.eventId,
          title: guest.event.title,
          location: guest.event.location,
          dateLabel: null,
          startsAt: guest.event.startsAt,
        }
      : null,
    forbiddenSecrets: secretsOf(
      guest.qrPayload,
      guest.reference,
      guest.publicToken,
      guest.signature,
    ),
    isSimulation: false,
    remainingSeats: 1,
    passKind: venue ? 'ticket' : 'invitation',
    isVenueVisitor: venue,
    venueLive: venue ? venueVisitorLiveFromGuest(guest) : null,
    invitationLive: venue
      ? null
      : {
          eventTitle: guest.event.title,
          accessTypeLabel: guest.accessTypeLabel,
          holderName: guest.holderName?.trim() || 'Invité',
          holderRole: guest.accessTypeLabel,
          reference: guest.reference,
          dateLabel: supportFromDate(guest.event.startsAt, guest.event.location) || '—',
          timeLabel: '',
          location: guest.event.location || '',
          qrValue: guest.qrPayload?.trim() || guest.reference,
        },
  };
}

const SIMULATION_QR = 'INVORA-SIMULATION';

/** Cartes d’exemple — visuel Accueil, jamais un vrai accès. */
export function buildVisitorSimulationCards(): VisitorHomeFeatured[] {
  const samples: Array<{ id: string; title: string; support: string; seats: number }> = [
    { id: 'sim-soiree', title: 'Soirée INVORA', support: 'Dakar · samedi 21:00', seats: 4 },
    { id: 'sim-after', title: 'After', support: 'Plateau · 23:30', seats: 2 },
    { id: 'sim-brunch', title: 'Brunch', support: 'Almadies · dimanche 12:00', seats: 1 },
  ];
  return samples.map((sample, index) => ({
    id: sample.id,
    eventId: null,
    title: sample.title,
    support: sample.support,
    coverUrl: null,
    ctaLabel: 'Récupérer ma carte',
    ctaRoute: '/public/claim',
    statusLabel: sample.seats > 1 ? `${sample.seats} places` : 'Simulation',
    qrValue: `${SIMULATION_QR}-${index + 1}`,
    comeShare: null,
    forbiddenSecrets: [`${SIMULATION_QR}-${index + 1}`],
    isSimulation: true,
    remainingSeats: sample.seats,
    passKind: 'simulation',
  }));
}

export function isVisitorSimulationQr(value: string | null | undefined): boolean {
  const raw = value?.trim() ?? '';
  return raw === SIMULATION_QR || raw.startsWith(`${SIMULATION_QR}-`);
}

export type VisitorHomeListScope = {
  /** Événements dont l’utilisateur est organisateur — exclus de l’espace visiteur. */
  ownedEventIds?: ReadonlySet<string>;
  viewerUserId?: string;
};

/** Invitations / billets visiteur encore utiles sur l’Accueil (sans archive ni accès orga). */
export function listVisitorHomeCards(
  accesses: WalletAccess[],
  guestPasses: DigitalPass[],
  scope: VisitorHomeListScope = {},
): VisitorHomeFeatured[] {
  const owned = scope.ownedEventIds ?? new Set<string>();
  const viewerUserId = scope.viewerUserId;
  const { sorted } = buildSmartWalletSections(accesses);
  const walletLive = sorted.filter(
    (a) => !isArchivedWallet(a) && isVisitorSpaceWalletAccess(a, owned, viewerUserId),
  );
  const walletCards = walletLive.map(cardFromWallet);
  const seenEvents = new Set(
    walletLive.map((a) => a.eventId?.trim()).filter((id): id is string => Boolean(id)),
  );
  const guestCards = sortGuestPassesForHome(guestPasses)
    .filter(
      (g) =>
        !isArchivedGuest(g) &&
        !seenEvents.has(g.eventId) &&
        isVisitorSpaceGuestPass(g, owned),
    )
    .map(cardFromGuest);
  return [...walletCards, ...guestCards];
}

/** Une carte par événement acheté — N places = N passes encore valides. */
export function groupVisitorHomeCardsByEvent(cards: VisitorHomeFeatured[]): VisitorHomeFeatured[] {
  const order: string[] = [];
  const groups = new Map<string, VisitorHomeFeatured[]>();
  for (const card of cards) {
    const key = card.eventId?.trim() || card.id;
    if (!groups.has(key)) {
      order.push(key);
      groups.set(key, []);
    }
    groups.get(key)!.push(card);
  }
  return order.map((key) => {
    const group = groups.get(key)!;
    const head = group[0]!;
    const remaining = group.length;
    const secrets = [...new Set(group.flatMap((c) => c.forbiddenSecrets))];
    const kind = group.some((c) => c.passKind === 'ticket') ? 'ticket' : head.passKind;
    return {
      ...head,
      id: `event:${key}`,
      remainingSeats: remaining,
      passKind: kind,
      statusLabel: remaining > 1 ? `${remaining} places` : head.statusLabel,
      forbiddenSecrets: secrets,
    };
  });
}

/** Accueil visiteur : uniquement les billets d’établissement. Invitations → Mes accès. */
export function listVisitorAccueilCards(
  accesses: WalletAccess[],
  guestPasses: DigitalPass[],
  scope: VisitorHomeListScope = {},
): VisitorHomeFeatured[] {
  const tickets = listVisitorHomeCards(accesses, guestPasses, scope).filter(
    (card) => card.isVenueVisitor === true,
  );
  return groupVisitorHomeCardsByEvent(tickets);
}

/** Prochain Pass à mettre en avant — compte d’abord, sinon carte réclamée sur cet appareil. */
export function pickVisitorHomeFeatured(
  accesses: WalletAccess[],
  guestPasses: DigitalPass[],
  scope: VisitorHomeListScope = {},
): VisitorHomeFeatured | null {
  return listVisitorHomeCards(accesses, guestPasses, scope)[0] ?? null;
}
