import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';

export type CancellationRequest = {
  id: string;
  accessId: string;
  status: string;
  createdAt: string;
  holderName: string;
};

const CANCEL_LABELS: Record<string, string> = {
  too_late: 'La demande se fait au moins 48 h avant le début.',
  already_used: 'Cet accès a déjà été utilisé.',
  not_paid: 'Seul un billet payé peut être annulé.',
  forbidden: 'Cette demande n’est pas autorisée.',
  access_not_found: 'Billet introuvable.',
};

function label(message: string): string {
  return CANCEL_LABELS[message] ?? message;
}

export async function requestAccessCancellation(accessId: string): Promise<string> {
  const { data, error } = await supabase.rpc('request_access_cancellation', {
    p_access_id: accessId,
  });
  if (error) throw new Error(label(getSupabaseMessage(error)));
  const row = data as { status?: string };
  return row.status === 'pending' ? 'Demande envoyée à l’organisateur.' : 'Demande déjà enregistrée.';
}

export async function listEventCancellationRequests(eventId: string): Promise<CancellationRequest[]> {
  const { data, error } = await supabase.rpc('list_event_cancellation_requests', {
    p_event_id: eventId,
  });
  if (error) throw new Error(getSupabaseMessage(error));
  const rows = Array.isArray(data) ? data : [];
  return rows.map((row) => {
    const item = row as Record<string, unknown>;
    return {
      id: String(item.id ?? ''),
      accessId: String(item.accessId ?? ''),
      status: String(item.status ?? ''),
      createdAt: String(item.createdAt ?? ''),
      holderName: String(item.holderName ?? '').trim() || 'Visiteur',
    };
  });
}

export async function decideAccessCancellation(requestId: string, accept: boolean): Promise<string> {
  const { data, error } = await supabase.rpc('decide_access_cancellation', {
    p_request_id: requestId,
    p_accept: accept,
  });
  if (error) throw new Error(label(getSupabaseMessage(error)));
  const row = (data ?? {}) as { status?: string; reason?: string };
  if (row.reason === 'already_used') throw new Error(label('already_used'));
  return String(row.status ?? '');
}

export type LiveQrResult =
  | { kind: 'live'; payload: string }
  | { kind: 'legacy' }
  | { kind: 'hidden' }
  | { kind: 'error' };

export async function fetchLiveEntryQr(token: string | null | undefined): Promise<LiveQrResult> {
  const value = token?.trim() ?? '';
  if (value.length < 8) return { kind: 'hidden' };
  const { data, error } = await supabase.rpc('live_entry_qr_public', { p_token: value });
  if (error) {
    if (/PGRST202|does not exist|Could not find the function/i.test(error.message)) {
      return { kind: 'legacy' };
    }
    if (/access_closed|access_not_found|forbidden/i.test(error.message)) {
      return { kind: 'hidden' };
    }
    return { kind: 'error' };
  }
  const payload = typeof data === 'string' ? data : '';
  return payload.startsWith('invora://') ? { kind: 'live', payload } : { kind: 'hidden' };
}
