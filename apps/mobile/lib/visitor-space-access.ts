import { resolveAccessPassType } from './access-identity/pass-config';
import type { PassType } from './access-identity/types';
import { isVenueVisitorAccess } from './venue-visitor-pass/from-wallet';
import type { DigitalPass } from '../types/digital-pass';
import type { WalletAccess } from '../types/wallet';

/**
 * Types d’accès qu’un visiteur peut tenir comme invité / acheteur.
 * Tout le reste (staff, scanner, organisation, etc.) est un accès d’équipe.
 */
export const VISITOR_INVITEE_PASS_TYPES: ReadonlySet<PassType> = new Set([
  'invite',
  'famille',
  'participant',
  'vip',
  'vvip',
]);

export function isVisitorInviteePassType(type: PassType): boolean {
  return VISITOR_INVITEE_PASS_TYPES.has(type);
}

export function passTypeFromWalletAccess(access: WalletAccess): PassType {
  return resolveAccessPassType(access.accessTypeLabel || access.accessType || '');
}

export function passTypeFromGuestPass(pass: DigitalPass): PassType {
  return resolveAccessPassType(pass.accessTypeLabel || pass.passType || '');
}

/**
 * Accès affichable dans l’espace visiteur :
 * — billet d’établissement acheté ;
 * — invitation / VIP reçue pour un événement que tu n’organises pas ;
 * jamais un pass d’équipe, jamais un événement dont tu es l’organisateur.
 */
export function isVisitorSpaceWalletAccess(
  access: WalletAccess,
  ownedEventIds: ReadonlySet<string> = new Set(),
  viewerUserId?: string,
): boolean {
  if (isVenueVisitorAccess(access)) return true;
  if (viewerUserId && access.organizerId && access.organizerId === viewerUserId) return false;
  const eventId = access.eventId?.trim();
  if (eventId && ownedEventIds.has(eventId)) return false;
  return isVisitorInviteePassType(passTypeFromWalletAccess(access));
}

export function isVisitorSpaceGuestPass(
  pass: DigitalPass,
  ownedEventIds: ReadonlySet<string> = new Set(),
): boolean {
  if (pass.sourceKind === 'ticket') return true;
  const eventId = pass.eventId?.trim();
  if (eventId && ownedEventIds.has(eventId)) return false;
  return isVisitorInviteePassType(passTypeFromGuestPass(pass));
}

export function filterVisitorSpaceWallet<T extends WalletAccess>(
  accesses: T[],
  ownedEventIds: ReadonlySet<string> = new Set(),
  viewerUserId?: string,
): T[] {
  return accesses.filter((row) => isVisitorSpaceWalletAccess(row, ownedEventIds, viewerUserId));
}

export function filterVisitorSpaceGuests(
  passes: DigitalPass[],
  ownedEventIds: ReadonlySet<string> = new Set(),
): DigitalPass[] {
  return passes.filter((row) => isVisitorSpaceGuestPass(row, ownedEventIds));
}

export type MesAccesSpace = 'all' | 'visitor' | 'organizer';

export const MES_ACCES_SPACE_LABELS: Record<MesAccesSpace, string> = {
  all: 'Tous',
  visitor: 'Visiteur',
  organizer: 'Organisateur',
};
