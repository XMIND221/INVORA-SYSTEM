/**
 * Snapshots Pass — copie locale titre + QR pour ouvrir un Pass sans réseau.
 * Le cache Wallet complet reste la source principale ; ceci est le filet.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseEstablishmentType } from '@/lib/venue-visitor-pass/from-wallet';
import type { WalletAccess } from '@/types/wallet';

const PREFIX = 'invora.offline-pass.v1';

export type OfflinePassSnapshot = {
  accessId: string;
  eventId: string;
  title: string;
  qrPayload: string;
  accessTypeLabel: string;
  startsAt: string | null;
  venue: string | null;
  universe: 'inviter' | 'vendre';
  savedAt: string;
  isProfessionalVenue?: boolean;
  establishmentType?: string;
  holderName?: string;
  passKind?: 'invitation' | 'ticket';
  ticketPriceFcfa?: number | null;
  offerValidFrom?: string | null;
  offerConditions?: string | null;
};

export async function saveOfflinePassSnapshot(
  userId: string,
  pass: OfflinePassSnapshot,
): Promise<void> {
  try {
    await AsyncStorage.setItem(`${PREFIX}:${userId}:${pass.accessId}`, JSON.stringify(pass));
  } catch {
    /* ignore */
  }
}

export async function readOfflinePassSnapshot(
  userId: string,
  accessId: string,
): Promise<OfflinePassSnapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(`${PREFIX}:${userId}:${accessId}`);
    if (!raw) return null;
    return JSON.parse(raw) as OfflinePassSnapshot;
  } catch {
    return null;
  }
}

export async function listOfflinePassIds(userId: string): Promise<string[]> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const prefix = `${PREFIX}:${userId}:`;
    return keys.filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length));
  } catch {
    return [];
  }
}

export async function listOfflinePassSnapshots(userId: string): Promise<OfflinePassSnapshot[]> {
  const ids = await listOfflinePassIds(userId);
  const rows = await Promise.all(ids.map((id) => readOfflinePassSnapshot(userId, id)));
  return rows.filter((row): row is OfflinePassSnapshot => row != null);
}

export function snapshotFromWalletAccess(access: WalletAccess): OfflinePassSnapshot {
  const qr = access.accessCode || access.qrCode || access.publicToken;
  return {
    accessId: access.accessId,
    eventId: access.eventId,
    title: access.eventTitle,
    qrPayload: qr,
    accessTypeLabel: access.accessTypeLabel,
    startsAt: access.eventDate ?? null,
    venue: access.eventLocation ?? null,
    universe: access.universe,
    savedAt: new Date().toISOString(),
    isProfessionalVenue: access.isProfessionalVenue,
    establishmentType: access.establishmentType,
    holderName: access.holderName,
    passKind: access.passKind,
    ticketPriceFcfa: access.ticketPriceFcfa ?? null,
    offerValidFrom: access.offerValidFrom ?? null,
    offerConditions: access.offerConditions ?? null,
  };
}

export async function syncOfflinePassSnapshots(
  userId: string,
  accesses: WalletAccess[],
): Promise<void> {
  await Promise.all(
    accesses
      .filter((a) => a.accessId && (a.accessCode || a.qrCode || a.publicToken))
      .map((a) => saveOfflinePassSnapshot(userId, snapshotFromWalletAccess(a))),
  );
}

export function walletAccessFromSnapshot(snap: OfflinePassSnapshot): WalletAccess {
  return {
    accessId: snap.accessId,
    eventId: snap.eventId,
    holderName: snap.holderName ?? '',
    phone: '',
    accessType: 'pass',
    accessTypeLabel: snap.accessTypeLabel || 'Pass',
    qrCode: snap.qrPayload,
    accessCode: snap.qrPayload,
    status: 'claimed',
    claimed: true,
    createdAt: snap.savedAt,
    universe: snap.universe,
    passKind: snap.passKind ?? (snap.universe === 'vendre' ? 'ticket' : 'invitation'),
    publicToken: snap.qrPayload,
    eventTitle: snap.title,
    eventDate: snap.startsAt ?? undefined,
    eventLocation: snap.venue ?? undefined,
    walletTab: 'upcoming',
    secureLink: '',
    isProfessionalVenue: snap.isProfessionalVenue,
    establishmentType: snap.establishmentType
      ? parseEstablishmentType(snap.establishmentType)
      : undefined,
    ticketPriceFcfa: snap.ticketPriceFcfa ?? null,
    offerValidFrom: snap.offerValidFrom ?? null,
    offerConditions: snap.offerConditions ?? null,
  };
}
