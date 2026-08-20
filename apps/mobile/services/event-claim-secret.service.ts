import {
  persistLocalClaimSecret,
  readLocalClaimSecret,
} from '@/lib/claim-secret-fallback';
import { supabase } from '@/lib/supabase';

/**
 * Code secret organisateur — toujours aligné sur `events.claim_secret_code` (DB).
 * Ne jamais inventer un code local divergent : les invités vérifient uniquement la DB.
 */
export async function fetchEventClaimSecret(eventId: string, slug?: string | null): Promise<string> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('ensure_event_claim_secret', { p_event_id: eventId });

  if (!error) {
    const code = String(data ?? '').trim();
    if (code) {
      await persistLocalClaimSecret(eventId, code);
      return code;
    }
  }

  const msg = (error?.message ?? '').toLowerCase();
  if (msg.includes('forbidden') || msg.includes('auth_required')) {
    return '';
  }

  if (error) {
    console.warn('[claim-secret] RPC failed:', error.message);
  }

  // Cache local uniquement s'il est encore valide côté DB (évite « code incorrect »).
  const local = await readLocalClaimSecret(eventId);
  if (local) {
    const eventKey = (slug?.trim() || eventId).trim();
    const { data: verified } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('verify_event_claim_secret', {
      p_event_key: eventKey,
      p_secret_code: local,
    });
    if (
      verified &&
      typeof verified === 'object' &&
      (verified as { ok?: boolean }).ok === true
    ) {
      return local;
    }
  }

  return '';
}
