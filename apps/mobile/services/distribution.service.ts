import { PARTICIPANT_ROLES } from '@/lib/access-types';
import { buildPassLink, buildBulkShareText as composeBulkShareText } from '@/lib/distribution-share';
import { buildOfficialCardClaimUrl, guestClaimStatusLabel } from '@/lib/inviter-official-card-flow';
import { env } from '@/lib/env';
import { logEventAction } from '@/lib/log-event-action';
import { supabase } from '@/lib/supabase';
import { listTeamMembersSafe } from '@/services/event-team.service';
import type {
  DistributionCard,
  DistributionCardStatus,
  DistributionChannel,
  DistributionQueueSummary,
} from '@/types/distribution';

const STATUS_LABELS: Record<DistributionCardStatus, string> = {
  pending: guestClaimStatusLabel('pending'),
  sent: guestClaimStatusLabel('sent'),
  opened: guestClaimStatusLabel('opened'),
  claimed: guestClaimStatusLabel('claimed'),
  downloaded: guestClaimStatusLabel('downloaded'),
  scanned: guestClaimStatusLabel('scanned'),
  active: guestClaimStatusLabel('active'),
};

function labelForCode(code: string): string {
  return PARTICIPANT_ROLES.find((r) => r.code === code)?.label ?? code;
}

function guestStatus(
  raw: string,
  distributedAt: string | null,
  cardDownloadedAt: string | null,
): DistributionCardStatus {
  if (raw === 'scanned') return 'scanned';
  if (cardDownloadedAt) return 'downloaded';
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
  card_downloaded_at?: string | null;
};

async function fetchDistributionInvitations(eventId: string) {
  const full = await supabase
    .from('invitations')
    .select(
      'id, guest_first_name, guest_last_name, guest_name, guest_phone, guest_email, access_type_code, token, unique_code, status, distributed_at, card_downloaded_at',
    )
    .eq('event_id', eventId)
    .order('created_at', { ascending: false });

  if (!full.error) return full;

  const msg = full.error.message.toLowerCase();
  if (msg.includes('card_downloaded_at') || msg.includes('column')) {
    return supabase
      .from('invitations')
      .select(
        'id, guest_first_name, guest_last_name, guest_name, guest_phone, guest_email, access_type_code, token, unique_code, status, distributed_at',
      )
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });
  }

  return full;
}

export async function listDistributionQueue(eventId: string): Promise<DistributionQueueSummary> {
  const [invRes, members, eventRes] = await Promise.all([
    fetchDistributionInvitations(eventId),
    listTeamMembersSafe(eventId),
    supabase.from('events').select('slug').eq('id', eventId).maybeSingle(),
  ]);

  if (invRes.error) throw invRes.error;

  const eventSlug = eventRes.data?.slug ? String(eventRes.data.slug) : undefined;
  const officialClaimUrl = buildOfficialCardClaimUrl(eventId, eventSlug);

  const cards: DistributionCard[] = [];

  for (const row of (invRes.data ?? []) as InvitationRow[]) {
    const token = String(row.token ?? '');
    const code = String(row.unique_code ?? token.slice(0, 12));
    const status = guestStatus(
      String(row.status ?? 'created'),
      row.distributed_at,
      row.card_downloaded_at ?? null,
    );
    const name =
      row.guest_name?.trim() ||
      `${row.guest_first_name ?? ''} ${row.guest_last_name ?? ''}`.trim() ||
      'Invité';

    cards.push({
      id: String(row.id),
      kind: 'guest',
      displayName: name,
      firstName: row.guest_first_name?.trim() || name.split(/\s+/)[0] || null,
      phone: row.guest_phone,
      email: row.guest_email,
      accessLabel: labelForCode(String(row.access_type_code ?? 'standard')),
      accessTypeCode: String(row.access_type_code ?? 'standard'),
      accessCode: code,
      shareLink: officialClaimUrl,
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
      accessTypeCode: member.teamCode ?? 'staff',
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
    .in('status', ['created', 'pending']);

  if (error) throw error;
}

export type DistributionSelection = {
  guestIds: string[];
  teamIds: string[];
};

export function splitDistributionSelection(cards: DistributionCard[]): DistributionSelection {
  const guestIds: string[] = [];
  const teamIds: string[] = [];
  for (const card of cards) {
    if (card.kind === 'guest') guestIds.push(card.id);
    else teamIds.push(card.id);
  }
  return { guestIds, teamIds };
}

/** Marque les invitations invités comme distribuées (envoi manuel ou groupé). */
export async function markCardsDistributed(
  eventId: string,
  cards: DistributionCard[],
): Promise<{ guests: number; team: number }> {
  const { guestIds, teamIds } = splitDistributionSelection(cards);
  if (guestIds.length > 0) {
    await markInvitationsDistributed(eventId, guestIds);
  }
  return { guests: guestIds.length, team: teamIds.length };
}

export function buildBulkShareText(
  cards: DistributionCard[],
  eventTitle: string,
  options?: { eventId?: string; claimSecret?: string; officialClaimUrl?: string },
): string {
  return composeBulkShareText(cards, eventTitle, options);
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
  const queued = Number(row.queued ?? 0);
  if (queued > 0) {
    void logEventAction({
      eventId,
      actionKey: 'guests.distributed',
      actionLabel: `a lancé la distribution de ${queued} invitation${queued > 1 ? 's' : ''}`,
      metadata: { queued, channels },
    });
  }
  return { queued };
}
