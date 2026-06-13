import { PARTICIPANT_ROLES } from '@/lib/access-types';
import {
  buildGuestInviteLink,
  buildPassLink,
} from '@/lib/distribution-share';
import { env } from '@/lib/env';
import { supabase } from '@/lib/supabase';
import { listTeamMembersSafe } from '@/services/event-team.service';
import type {
  DistributionCard,
  DistributionCardStatus,
  DistributionChannel,
  DistributionQueueSummary,
} from '@/types/distribution';

const STATUS_LABELS: Record<DistributionCardStatus, string> = {
  pending: 'En attente',
  sent: 'Envoyé',
  opened: 'Ouvert',
  claimed: 'Confirmé',
  scanned: 'Scanné',
  active: 'Actif',
};

function labelForCode(code: string): string {
  return PARTICIPANT_ROLES.find((r) => r.code === code)?.label ?? code;
}

function guestStatus(raw: string, distributedAt: string | null): DistributionCardStatus {
  if (raw === 'scanned') return 'scanned';
  if (raw === 'claimed') return 'claimed';
  if (raw === 'opened') return 'opened';
  if (raw === 'distributed' || distributedAt) return 'sent';
  return 'pending';
}

function teamStatus(memberStatus: string): DistributionCardStatus {
  if (memberStatus === 'active') return 'active';
  if (memberStatus === 'invited') return 'pending';
  return 'sent';
}

type InvitationRow = {
  id: string;
  guest_first_name: string | null;
  guest_last_name: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  guest_email: string | null;
  access_type_code: string | null;
  token: string | null;
  unique_code: string | null;
  status: string | null;
  distributed_at: string | null;
};

export async function listDistributionQueue(eventId: string): Promise<DistributionQueueSummary> {
  const [invRes, members] = await Promise.all([
    supabase
      .from('invitations')
      .select(
        'id, guest_first_name, guest_last_name, guest_name, guest_phone, guest_email, access_type_code, token, unique_code, status, distributed_at',
      )
      .eq('event_id', eventId)
      .order('created_at', { ascending: false }),
    listTeamMembersSafe(eventId),
  ]);

  if (invRes.error) throw invRes.error;

  const cards: DistributionCard[] = [];

  for (const row of (invRes.data ?? []) as InvitationRow[]) {
    const token = String(row.token ?? '');
    const code = String(row.unique_code ?? token.slice(0, 12));
    const status = guestStatus(String(row.status ?? 'created'), row.distributed_at);
    const name =
      row.guest_name?.trim() ||
      `${row.guest_first_name ?? ''} ${row.guest_last_name ?? ''}`.trim() ||
      'Invité';

    cards.push({
      id: String(row.id),
      kind: 'guest',
      displayName: name,
      phone: row.guest_phone,
      email: row.guest_email,
      accessLabel: labelForCode(String(row.access_type_code ?? 'standard')),
      accessCode: code,
      shareLink: token ? buildGuestInviteLink(token) : buildPassLink(code),
      status,
      statusLabel: STATUS_LABELS[status],
      pending: status === 'pending',
    });
  }

  for (const member of members) {
    const ref = member.badgeReference ?? member.staffId;
    const status = teamStatus(member.memberStatus);
    cards.push({
      id: member.id,
      kind: 'team',
      displayName: member.displayName ?? 'Membre équipe',
      phone: member.phone,
      email: member.email,
      accessLabel: member.missionLabel || member.teamLabel || 'Équipe',
      accessCode: ref,
      shareLink: ref ? buildPassLink(ref) : `${env.appUrl}/public/team`,
      status,
      statusLabel: STATUS_LABELS[status],
      pending: status === 'pending',
    });
  }

  const pending = cards.filter((c) => c.pending).length;
  const sent = cards.filter((c) => !c.pending).length;

  return {
    total: cards.length,
    pending,
    sent,
    guests: cards.filter((c) => c.kind === 'guest').length,
    team: cards.filter((c) => c.kind === 'team').length,
    cards,
  };
}

export async function markInvitationsDistributed(
  eventId: string,
  invitationIds: string[],
): Promise<void> {
  if (invitationIds.length === 0) return;

  const { error } = await supabase
    .from('invitations')
    .update({
      status: 'distributed',
      distributed_at: new Date().toISOString(),
    })
    .eq('event_id', eventId)
    .in('id', invitationIds)
    .eq('status', 'created');

  if (error) throw error;
}

export async function enqueueInviterDistributions(
  eventId: string,
  invitationIds: string[],
  channels: DistributionChannel[],
): Promise<{ queued: number }> {
  if (invitationIds.length === 0 || channels.length === 0) {
    return { queued: 0 };
  }

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('enqueue_inviter_distributions', {
    p_event_id: eventId,
    p_invitation_ids: invitationIds,
    p_channels: channels,
  });

  if (error) throw error;
  const row = (data ?? {}) as { queued?: number };
  return { queued: Number(row.queued ?? 0) };
}
