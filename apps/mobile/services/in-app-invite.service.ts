import { isRpcMissing, getSupabaseMessage } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';

export type InAppInviteResult = {
  ok: boolean;
  sent: number;
  skipped: number;
};

/** Envoie l’invitation in-app aux invités déjà inscrits sur INVORA (match téléphone). */
export async function sendInviterInAppInvites(
  eventId: string,
  invitationIds: string[],
): Promise<InAppInviteResult> {
  if (invitationIds.length === 0) {
    return { ok: true, sent: 0, skipped: 0 };
  }

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('send_inviter_in_app_invites', {
    p_event_id: eventId,
    p_invitation_ids: invitationIds,
  });

  if (error) {
    if (isRpcMissing(error)) {
      throw new Error('Envoi in-app indisponible — migrer la base puis réessayer.');
    }
    throw new Error(getSupabaseMessage(error) || 'Envoi in-app impossible');
  }

  const row = (data ?? {}) as Record<string, unknown>;
  return {
    ok: row.ok !== false,
    sent: Number(row.sent ?? 0),
    skipped: Number(row.skipped ?? 0),
  };
}

/** Rattache les invitations orphelines au compte connecté (téléphone / email). */
export async function reconcileUserInvitations(): Promise<number> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reconcile_user_invitations', {});

  if (error) {
    if (isRpcMissing(error)) return 0;
    console.warn('[in-app-invite] reconcile failed', getSupabaseMessage(error));
    return 0;
  }
  return Number(data ?? 0);
}
