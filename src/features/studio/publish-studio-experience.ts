import { validatePublication } from '@/features/engines/publication.engine';
import { applyStudioDefaults } from '@/lib/studio-defaults';
import { createExperienceFromDraft, publishExperienceFromDraft } from '@/features/event-engine';
import { lovableEventHub } from '@/lib/constants';
import { rpcCall } from '@/lib/supabase-call';
import { uploadStudioCover } from '@/components/lovable/studio/studio-cover-upload';
import type { Event } from '@/types/database';
import type { ExperienceDraft } from '@/types/event';
import * as eventsService from '@/services/events.service';

/** Date exploitable par Postgres (TIMESTAMPTZ). */
export function normalizeStartsAtForDb(
  startsAt?: string,
  dateLabel?: string,
): string | undefined {
  for (const raw of [startsAt, dateLabel]) {
    if (!raw?.trim()) continue;
    const trimmed = raw.trim();
    const ms = Date.parse(trimmed);
    if (!Number.isNaN(ms)) return new Date(ms).toISOString();
    const m = trimmed.match(/^(\d{1,2})\s+([A-Za-zéû.]+)\s+(\d{4})$/);
    if (m) {
      const day = Number(m[1]);
      const year = Number(m[3]);
      const monthKey = m[2]!.replace(/\./g, '').slice(0, 3).toLowerCase();
      const months: Record<string, number> = {
        jan: 0,
        fév: 1,
        fev: 1,
        mar: 2,
        avr: 3,
        mai: 4,
        jun: 5,
        jui: 6,
        jul: 6,
        aoû: 7,
        aou: 7,
        sep: 8,
        oct: 9,
        nov: 10,
        déc: 11,
        dec: 11,
      };
      const month = months[monthKey];
      if (month !== undefined) {
        return new Date(Date.UTC(year, month, day)).toISOString();
      }
    }
  }
  return undefined;
}

export function sanitizeDraftForPublish(draft: ExperienceDraft): ExperienceDraft {
  const startsAt = normalizeStartsAtForDb(draft.startsAt, draft.dateLabel);
  let coverUrl = draft.coverUrl;
  if (coverUrl?.startsWith('blob:')) {
    coverUrl = undefined;
  }
  const capacity =
    typeof draft.capacity === 'number' && draft.capacity > 0 ? draft.capacity : undefined;
  return { ...draft, startsAt, coverUrl, capacity };
}

function publishErrorMessage(err: unknown): string {
  if (err && typeof err === 'object') {
    const o = err as { message?: string; code?: string; details?: string };
    if (o.message?.includes('invalid_status_transition')) {
      return 'Publication refusée : l’expérience n’est plus en brouillon (rechargez la page).';
    }
    if (o.message?.includes('auth_required')) return 'Session expirée — reconnectez-vous.';
    if (o.message?.includes('forbidden')) return 'Accès refusé — vous n’êtes pas organisateur.';
    if (o.message?.includes('invalid_title')) return 'Le titre doit contenir au moins 2 caractères.';
    if (o.message?.includes('request_timeout')) {
      return 'La requête Supabase a expiré — vérifiez .env et le réseau.';
    }
    if (o.message) return o.message;
    if (o.details) return o.details;
  }
  if (err instanceof Error) return err.message;
  return 'Publication impossible';
}

/** Upload image en arrière-plan — ne bloque pas la publication. */
function scheduleCoverUpload(organizerId: string, eventId: string, file: File): void {
  void (async () => {
    try {
      const url = await uploadStudioCover(organizerId, file);
      if (url) {
        await eventsService.updateExperience({ eventId, coverUrl: url });
      }
    } catch (e) {
      console.error('[PUBLISH ERROR] uploadImage', e);
    }
  })();
}

export type PublishStudioResult = {
  event: Event;
  destination: string;
};

export async function publishStudioExperience(input: {
  organizerId: string;
  draft: ExperienceDraft;
  coverFile?: File | null;
}): Promise<PublishStudioResult> {
  const { organizerId, draft, coverFile } = input;
  const publishDraft = sanitizeDraftForPublish(applyStudioDefaults(draft));

  const check = validatePublication({
    title: publishDraft.title,
    universe: publishDraft.universe,
    visibility: publishDraft.visibility,
    ...(publishDraft.startsAt ? { startsAt: publishDraft.startsAt } : {}),
  });

  if (!check.canPublish) {
    throw new Error(`Publication bloquée : ${check.blockers.join(', ')}`);
  }
  console.log('[PUBLISH] VALIDATION OK');

  let event: Event;
  const existingId = publishDraft.eventId;

  if (!existingId) {
    console.log('[PUBLISH] BEFORE CREATE');
    event = await createExperienceFromDraft(organizerId, publishDraft);
    console.log('[PUBLISH] AFTER CREATE', event.id, event.status);

    try {
      await rpcCall('publish_experience', { p_event_id: event.id }, 15_000);
    } catch (publishErr) {
      console.error('[PUBLISH ERROR] publish_experience after create', publishErr);
      throw new Error(
        `${publishErrorMessage(publishErr)} (brouillon créé : ${event.id.slice(0, 8)}…)`,
      );
    }
    event = { ...event, status: 'published' };
    console.log('[PUBLISH] AFTER CREATE', event.id, 'published');
  } else {
    console.log('[PUBLISH] BEFORE CREATE (update+publish path)', existingId);
    event = await publishExperienceFromDraft(existingId, publishDraft);
    console.log('[PUBLISH] AFTER CREATE', event.id, event.status);
  }

  if (coverFile) {
    scheduleCoverUpload(organizerId, event.id, coverFile);
  }

  const destination = lovableEventHub(event.id);
  console.log('[PUBLISH] BEFORE REDIRECT', destination);
  return { event, destination };
}

export function logPublishError(error: unknown): string {
  console.error('[PUBLISH ERROR]', error);
  return publishErrorMessage(error);
}
