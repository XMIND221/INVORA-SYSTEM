import { getDeviceId } from '@/lib/device-id';
import { getSupabaseMessage, isRpcMissing } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';

/** Invitation reçue sur le numéro WhatsApp vérifié du compte (onglet Accès). */
export type PhoneInvitation = {
  invitationId: string;
  eventId: string;
  eventRef: string;
  eventTitle: string;
  startsAt: string | null;
  location: string | null;
  coverUrl: string | null;
  category: string | null;
  organizerName: string;
  firstName: string;
  accessTypeCode: string;
  status: string;
  mine: boolean;
  claimed: boolean;
  walletPassId: string | null;
};

export type PhoneInvitationsResult = {
  /** false : le compte n'a pas de numéro vérifié (inscrit par email). */
  phoneVerified: boolean;
  items: PhoneInvitation[];
  /** true : la fonction n'existe pas encore en base. */
  unavailable?: boolean;
};

function str(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

function mapItem(raw: unknown): PhoneInvitation | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const invitationId = str(r.invitationId);
  if (!invitationId) return null;
  return {
    invitationId,
    eventId: str(r.eventId),
    eventRef: str(r.eventRef) || str(r.eventId),
    eventTitle: str(r.eventTitle) || 'Événement',
    startsAt: str(r.startsAt) || null,
    location: str(r.location) || null,
    coverUrl: str(r.coverUrl) || null,
    category: str(r.category) || null,
    organizerName: str(r.organizerName) || "L'organisateur",
    firstName: str(r.firstName) || 'Invité',
    accessTypeCode: str(r.accessTypeCode) || 'standard',
    status: str(r.status),
    mine: r.mine === true,
    claimed: r.claimed === true,
    walletPassId: str(r.walletPassId) || null,
  };
}

export async function fetchMyPhoneInvitations(): Promise<PhoneInvitationsResult> {
  const { data, error } = await supabase.rpc('my_phone_invitations' as never);
  if (error) {
    if (isRpcMissing(error)) return { phoneVerified: false, items: [], unavailable: true };
    throw new Error(getSupabaseMessage(error));
  }
  const row = (data ?? {}) as Record<string, unknown>;
  if (row.ok === false) return { phoneVerified: false, items: [] };
  const items = Array.isArray(row.items) ? row.items.map(mapItem).filter(Boolean) : [];
  return { phoneVerified: row.phoneVerified === true, items: items as PhoneInvitation[] };
}

export type ClaimPhoneInvitationResult = { ok: true } | { ok: false; reason: string };

export async function claimMyPhoneInvitation(invitationId: string): Promise<ClaimPhoneInvitationResult> {
  const deviceId = await getDeviceId();
  const { data, error } = await supabase.rpc('claim_my_phone_invitation' as never, {
    p_invitation_id: invitationId,
    p_device_id: deviceId,
  } as never);
  if (error) return { ok: false, reason: isRpcMissing(error) ? 'unavailable' : 'network' };
  const row = (data ?? {}) as Record<string, unknown>;
  if (row.ok === true) return { ok: true };
  return { ok: false, reason: str(row.reason) || 'unknown' };
}

export function phoneInvitationErrorLabel(reason: string): string {
  switch (reason) {
    case 'already_claimed_other_device':
      return 'Cette invitation est déjà sur un autre téléphone.';
    case 'insufficient_credits':
      return "L'organisateur doit recharger ses crédits. Réessayez plus tard.";
    case 'phone_not_verified':
      return 'Votre numéro WhatsApp doit être vérifié.';
    case 'rate_limited':
      return 'Trop d’essais. Réessayez dans quelques minutes.';
    case 'not_found':
      return "Cette invitation n'est plus disponible.";
    default:
      return 'Impossible d’ajouter cette invitation. Réessayez.';
  }
}
