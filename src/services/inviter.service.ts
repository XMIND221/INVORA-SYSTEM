import { supabase } from '@/supabase/client';
import {
  buildEmailShareSubject,
  buildWhatsAppShareText,
  buildGuestQrPayload,
  computeInviterAnalytics,
  generateGuestToken,
  generateUniqueAccessCode,
  normalizePhone,
  validateGuestInput,
} from '@/features/engines/inviter.engine';
import {
  mapAccessTypeRow,
  mapInvitationRow,
  mapPublicInvitationView,
  type InvitationByTokenRow,
} from '@/lib/invitation-mapper';
import { enqueueInviterDistributions } from '@/services/notification.service';
import type {
  DistributionChannel,
  InviterAccessType,
  InviterAnalyticsSnapshot,
  InviterGuest,
  InviterGuestInput,
  PublicInvitationView,
} from '@/types/inviter';

const DEFAULT_ACCESS_TYPES: Omit<InviterAccessType, 'id' | 'eventId'>[] = [
  { code: 'standard', label: 'Standard', description: 'Accès standard' },
  { code: 'vip', label: 'VIP', description: 'Accès VIP' },
  { code: 'staff', label: 'Staff', description: 'Équipe & staff' },
  { code: 'partner', label: 'Partenaire', description: 'Partenaire' },
  { code: 'presse', label: 'Presse', description: 'Presse & médias' },
];

function rpcRow<T>(data: unknown): T | null {
  if (!data) return null;
  if (Array.isArray(data)) return (data[0] as T) ?? null;
  return data as T;
}

async function ensureDefaultAccessTypes(eventId: string): Promise<void> {
  const { count, error: countErr } = await supabase
    .from('access_types')
    .select('id', { count: 'exact', head: true })
    .eq('event_id', eventId);

  if (countErr) throw countErr;
  if ((count ?? 0) > 0) return;

  const { error } = await supabase.from('access_types').insert(
    DEFAULT_ACCESS_TYPES.map((t) => ({
      event_id: eventId,
      code: t.code,
      label: t.label,
      description: t.description ?? null,
    })),
  );
  if (error) throw error;
}

async function accessTypeLabelFor(eventId: string, code: string): Promise<string> {
  const types = await inviterService.listAccessTypes(eventId);
  return types.find((t) => t.code === code)?.label ?? code;
}

export const inviterService = {
  async initEvent(eventId: string): Promise<void> {
    await ensureDefaultAccessTypes(eventId);
  },

  async listGuests(eventId: string): Promise<InviterGuest[]> {
    const { data, error } = await supabase
      .from('invitations')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []).map(mapInvitationRow);
  },

  async listAccessTypes(eventId: string): Promise<InviterAccessType[]> {
    await ensureDefaultAccessTypes(eventId);
    const { data, error } = await supabase
      .from('access_types')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    const rows = (data ?? []).map(mapAccessTypeRow);
    if (rows.length > 0) return rows;

    return DEFAULT_ACCESS_TYPES.map((t, i) => ({
      id: `default-${t.code}-${i}`,
      eventId,
      ...t,
    }));
  },

  async addGuest(
    eventId: string,
    input: InviterGuestInput,
  ): Promise<{ guest?: InviterGuest; errors?: string[] }> {
    const validation = validateGuestInput(input);
    if (!validation.valid) return { errors: validation.errors };

    const id = crypto.randomUUID();
    const token = generateGuestToken();
    const uniqueCode = generateUniqueAccessCode(eventId);
    const qrPayload = buildGuestQrPayload(eventId, id, token);
    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const phone = normalizePhone(input.phone);

    const { data, error } = await supabase
      .from('invitations')
      .insert({
        id,
        event_id: eventId,
        guest_first_name: firstName,
        guest_last_name: lastName,
        guest_name: `${firstName} ${lastName}`,
        guest_phone: phone,
        guest_email: input.email?.trim() || null,
        access_type_code: input.accessTypeCode,
        token,
        unique_code: uniqueCode,
        qr_payload: qrPayload,
        status: 'created',
      })
      .select()
      .single();

    if (error) throw error;
    return { guest: mapInvitationRow(data) };
  },

  async distribute(
    eventId: string,
    guestIds: string[],
    channels: DistributionChannel[],
  ): Promise<void> {
    if (guestIds.length === 0 || channels.length === 0) return;
    await enqueueInviterDistributions(eventId, guestIds, channels);
  },

  async getPublicInvitation(token: string): Promise<PublicInvitationView | null> {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_invitation_by_token', { p_token: token });

    if (error) throw error;
    const row = rpcRow<InvitationByTokenRow>(data);
    if (!row) return null;

    await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('mark_invitation_opened', { p_token: token });

    const label = await accessTypeLabelFor(row.event_id, row.access_type_code);
    return mapPublicInvitationView(row, label);
  },

  async claim(token: string, userId: string): Promise<void> {
    const { error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('claim_invitation', { p_token: token, p_user_id: userId });

    if (error) throw error;
  },

  async reconcileUser(userId: string): Promise<number> {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('reconcile_user_invitations', { p_user_id: userId });

    if (error) throw error;
    return Number(data ?? 0);
  },

  async analytics(eventId: string): Promise<InviterAnalyticsSnapshot> {
    const guests = await inviterService.listGuests(eventId);
    return computeInviterAnalytics(guests);
  },

  buildSharePayload(guest: InviterGuest, eventTitle: string) {
    return {
      whatsapp: buildWhatsAppShareText(guest, eventTitle),
      emailSubject: buildEmailShareSubject(eventTitle),
      emailBody: buildWhatsAppShareText(guest, eventTitle),
      link: guest.secureLink,
      code: guest.uniqueCode,
    };
  },

  computeAnalyticsFromGuests(guests: InviterGuest[]): InviterAnalyticsSnapshot {
    return computeInviterAnalytics(guests);
  },
};
