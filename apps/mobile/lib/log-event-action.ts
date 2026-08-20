import { appendEventActivity } from '@/services/event-collaborators.service';

/** Journal d'activité best-effort — ne bloque jamais le flux métier. */
export async function logEventAction(input: {
  eventId: string;
  actionKey: string;
  actionLabel: string;
  metadata?: Record<string, unknown>;
  actorName?: string;
}): Promise<void> {
  try {
    await appendEventActivity(input);
  } catch {
    /* best-effort */
  }
}

export const EVENT_ACTION_KEYS = {
  guestsAdded: 'guests.added',
  salesActivated: 'sales.activated',
  vipAccessUpdated: 'access.vip_updated',
  scannerAdded: 'scanner.added',
  collaboratorInvited: 'collaborator.invited',
} as const;
