import { GUEST_ACCESS_TYPES, PARTICIPANT_ROLES } from '@/lib/access-types';
import {
  buildGuestQrPayload,
  generateGuestToken,
  generateUniqueAccessCode,
  normalizePhone,
  validateGuestInput,
  type InviterGuestInput,
  type InviterGuestRow,
} from '@/lib/inviter-engine';
import { randomUUID } from '@/lib/random-id';
import { supabase } from '@/lib/supabase';
import { fetchHubParticipants } from '@/services/hub-operations.service';

export type GuestAccessTypeOption = {
  code: string;
  label: string;
  configured: number;
  issued: number;
  remaining: number;
};

export async function listGuestAccessTypes(eventId: string): Promise<GuestAccessTypeOption[]> {
  const participants = await fetchHubParticipants(eventId);
  const guestCodes = new Set(GUEST_ACCESS_TYPES.map((r) => r.code));

  const fromData = participants.rows
    .filter((r) => guestCodes.has(r.code))
    .map((r) => ({
      code: r.code,
      label: r.label,
      configured: r.configured,
      issued: r.issued,
      remaining: Math.max(0, r.configured - r.issued),
    }));

  if (fromData.length > 0) return fromData;

  const { data, error } = await supabase
    .from('access_types')
    .select('code, label, max_guests')
    .eq('event_id', eventId);

  if (error) throw error;

  return (data ?? [])
    .filter((row) => guestCodes.has(String((row as { code: string }).code)))
    .map((row) => {
      const r = row as { code: string; label: string; max_guests: number | null };
      const meta = PARTICIPANT_ROLES.find((p) => p.code === r.code);
      return {
        code: r.code,
        label: r.label || meta?.label || r.code,
        configured: Number(r.max_guests ?? 0),
        issued: 0,
        remaining: Number(r.max_guests ?? 0),
      };
    });
}

export async function canAddGuest(
  eventId: string,
  accessTypeCode: string,
): Promise<{ allowed: boolean; configured: number; issued: number; remaining: number }> {
  const types = await listGuestAccessTypes(eventId);
  const match = types.find((t) => t.code === accessTypeCode);
  if (!match) {
    return { allowed: true, configured: 0, issued: 0, remaining: 999 };
  }
  if (match.configured <= 0) {
    return { allowed: true, configured: 0, issued: match.issued, remaining: 999 };
  }
  return {
    allowed: match.issued < match.configured,
    configured: match.configured,
    issued: match.issued,
    remaining: match.remaining,
  };
}

function mapGuestRow(row: Record<string, unknown>): InviterGuestRow {
  return {
    id: String(row.id ?? ''),
    eventId: String(row.event_id ?? ''),
    firstName: String(row.guest_first_name ?? ''),
    lastName: String(row.guest_last_name ?? ''),
    guestName: String(row.guest_name ?? ''),
    phone: String(row.guest_phone ?? ''),
    email: row.guest_email != null ? String(row.guest_email) : null,
    accessTypeCode: String(row.access_type_code ?? 'standard'),
    token: String(row.token ?? ''),
    uniqueCode: String(row.unique_code ?? ''),
    status: String(row.status ?? 'created'),
  };
}

export async function addEventGuest(
  eventId: string,
  input: InviterGuestInput,
): Promise<{ guest?: InviterGuestRow; errors?: string[] }> {
  const validation = validateGuestInput(input);
  if (!validation.valid) return { errors: validation.errors };

  const quota = await canAddGuest(eventId, input.accessTypeCode);
  if (!quota.allowed) {
    return {
      errors: [
        `Quota atteint pour ce type (${quota.issued}/${quota.configured}). Augmentez la capacité dans Modifier l'événement.`,
      ],
    };
  }

  const id = randomUUID();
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
  return { guest: mapGuestRow(data as Record<string, unknown>) };
}
