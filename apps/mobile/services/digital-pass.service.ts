import { getDeviceId } from '@/lib/device-id';
import { normalizePassReference } from '@/lib/qr-payload';
import { supabase } from '@/lib/supabase';
import { getGuestPassByReference, saveGuestPass } from '@/services/guest-pass-cache.service';
import type { DigitalPass, GuestAccessSummary } from '@/types/digital-pass';

function mapSummary(row: unknown): GuestAccessSummary | null {
  if (!row || typeof row !== 'object') return null;
  const r = row as Record<string, unknown>;
  return {
    invitationCount: Number(r.invitationCount ?? 0),
    ticketCount: Number(r.ticketCount ?? 0),
    totalCount: Number(r.totalCount ?? 0),
    shouldPromptAccount: Boolean(r.shouldPromptAccount ?? false),
  };
}

function mapPass(data: Record<string, unknown>): DigitalPass {
  const event = (data.event ?? {}) as Record<string, unknown>;
  return {
    passId: String(data.passId ?? ''),
    eventId: String(data.eventId ?? ''),
    reference: String(data.reference ?? ''),
    passType: (data.passType as DigitalPass['passType']) ?? 'INVITATION',
    signature: String(data.signature ?? ''),
    status: (data.status as DigitalPass['status']) ?? 'active',
    qrPayload: String(data.qrPayload ?? ''),
    publicToken: String(data.publicToken ?? ''),
    sourceKind: data.sourceKind === 'ticket' ? 'ticket' : 'invitation',
    holderName: String(data.holderName ?? 'Invité'),
    accessTypeLabel: String(data.accessTypeLabel ?? 'Accès'),
    event: {
      title: String(event.title ?? 'Événement'),
      startsAt: event.startsAt != null ? String(event.startsAt) : null,
      endsAt: event.endsAt != null ? String(event.endsAt) : null,
      location: event.location != null ? String(event.location) : null,
      coverUrl: event.coverUrl != null ? String(event.coverUrl) : null,
      organizerName: String(event.organizerName ?? 'Organisateur'),
    },
    guestSummary: mapSummary(data.guestSummary),
  };
}

export async function fetchDigitalPass(
  rawReference: string,
  options?: { offlineFallback?: boolean },
): Promise<DigitalPass | null> {
  const reference = normalizePassReference(rawReference);
  if (!reference) return null;

  try {
    const deviceId = await getDeviceId();
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_digital_pass_by_reference', {
      p_reference: reference,
      p_device_id: deviceId,
    });

    if (error) throw error;
    if (!data || typeof data !== 'object') return null;

    const pass = mapPass(data as Record<string, unknown>);
    await saveGuestPass(pass);
    return pass;
  } catch {
    if (options?.offlineFallback !== false) {
      return getGuestPassByReference(reference);
    }
    throw new Error('pass_fetch_failed');
  }
}

export async function logPassDownload(
  passId: string,
  downloadKind: 'share' | 'image' | 'pdf' | 'apple_wallet' | 'google_wallet' = 'share',
): Promise<void> {
  const deviceId = await getDeviceId();
  await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('log_pass_download', {
    p_pass_id: passId,
    p_device_id: deviceId,
    p_download_kind: downloadKind,
    p_metadata: {},
  });
}
