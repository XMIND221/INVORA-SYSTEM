import {
  buildSmartWalletSections,
  getSmartWalletStatus,
} from '@/lib/wallet-premium';
import type { VisitorShareEventInput } from '@/lib/visitor-share-messages';
import type { DigitalPass } from '@/types/digital-pass';
import type { WalletAccess } from '@/types/wallet';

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
  };
}

function cardFromGuest(guest: DigitalPass): VisitorHomeFeatured {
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
    passKind: guest.sourceKind === 'ticket' ? 'ticket' : 'invitation',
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

/** Invitations / passes encore utiles sur l’Accueil (sans archive). */
export function listVisitorHomeCards(
  accesses: WalletAccess[],
  guestPasses: DigitalPass[],
): VisitorHomeFeatured[] {
  const { sorted } = buildSmartWalletSections(accesses);
  const walletCards = sorted.filter((a) => !isArchivedWallet(a)).map(cardFromWallet);
  const seenEvents = new Set(
    sorted.map((a) => a.eventId?.trim()).filter((id): id is string => Boolean(id)),
  );
  const guestCards = sortGuestPassesForHome(guestPasses)
    .filter((g) => !isArchivedGuest(g) && !seenEvents.has(g.eventId))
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

/** Accueil : une carte par événement acheté. Vide = rien (jamais de simulation). */
export function listVisitorAccueilCards(
  accesses: WalletAccess[],
  guestPasses: DigitalPass[],
): VisitorHomeFeatured[] {
  return groupVisitorHomeCardsByEvent(listVisitorHomeCards(accesses, guestPasses));
}

/** Prochain Pass à mettre en avant — compte d’abord, sinon carte réclamée sur cet appareil. */
export function pickVisitorHomeFeatured(
  accesses: WalletAccess[],
  guestPasses: DigitalPass[],
): VisitorHomeFeatured | null {
  return listVisitorHomeCards(accesses, guestPasses)[0] ?? null;
}
