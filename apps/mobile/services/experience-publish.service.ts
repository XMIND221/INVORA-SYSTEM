import { buildAccessTypesPayload, participantTotals } from '@/lib/access-types';
import { defaultVisibility, toStartsAtIso } from '@/lib/experience-validation';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { uploadEventCover } from '@/services/cover-upload.service';
import {
  createTicketType,
  rpcCreateExperience,
  rpcPublishExperience,
} from '@/services/experience.service';
import type { ExperienceCreateDraft } from '@/types/experience-create';

function buildDescription(draft: ExperienceCreateDraft): string {
  const parts = [draft.description.trim()];
  if (draft.categoryLabel.trim()) parts.unshift(`[${draft.categoryLabel.trim()}]`);
  if (draft.signatureMasterId) parts.push(`[signature:${draft.signatureMasterId}]`);
  if (draft.signatureLineId) parts.push(`[line:${draft.signatureLineId}]`);
  if (draft.selectedSubStyleId) parts.push(`[substyle:${draft.selectedSubStyleId}]`);
  return parts.filter(Boolean).join('\n');
}

function parsePublishError(error: unknown): string {
  const msg = getSupabaseMessage(error).toLowerCase();
  if (msg.includes('invalid_title')) return 'Le titre doit contenir au moins 2 caractères.';
  if (msg.includes('auth_required')) return 'Session expirée. Reconnectez-vous.';
  if (msg.includes('forbidden')) return 'Accès refusé.';
  if (msg.includes('invalid_status_transition')) return 'Publication refusée.';
  if (msg.includes('could not find the function') || msg.includes('pgrst202')) {
    return 'Service création indisponible — migration backend requise (Phase 34).';
  }
  return getSupabaseMessage(error) || 'Publication impossible';
}

export async function publishExperienceFromMobile(
  draft: ExperienceCreateDraft,
  organizerId: string,
): Promise<string> {
  const universe = draft.universe ?? 'inviter';
  if (!draft.categorySlug) throw new Error('Catégorie requise');
  if (!draft.selectedVariant) throw new Error('Variante requise');
  if (draft.title.trim().length < 2) throw new Error('Titre invalide');

  try {
    let coverUrl = draft.coverUrl?.trim() || undefined;
    if (draft.coverUri && !coverUrl) {
      coverUrl = await uploadEventCover(organizerId, draft.coverUri);
    }

    const startsAt = toStartsAtIso(draft.date, draft.time);
    const totals = participantTotals(draft.participantRoles);
    const capacity =
      universe === 'inviter'
        ? totals.total || parseInt(draft.accessCount, 10) || undefined
        : parseInt(draft.capacity, 10) || parseInt(draft.ticketQuantity, 10) || undefined;

    const accessTypes = buildAccessTypesPayload(draft.participantRoles);
    const locationLine = draft.locationAddress.trim() || draft.location.trim();

    const eventId = await rpcCreateExperience({
      title: draft.title.trim(),
      universe,
      visibility: defaultVisibility(universe),
      description: buildDescription(draft),
      location: locationLine,
      startsAt,
      coverUrl,
      capacity,
      creativeCategory: draft.categorySlug,
      locationLat: draft.locationLat,
      locationLng: draft.locationLng,
      locationPlaceId: draft.locationPlaceId || undefined,
      locationAddress: draft.locationAddress || locationLine,
      selectedVariant: draft.signatureMasterId ?? draft.selectedVariant.name,
      accessTypes,
    });

    if (universe === 'vendre') {
      const priceFcfa = parseInt(draft.ticketPriceFcfa.replace(/\s/g, ''), 10);
      const quantity = parseInt(draft.ticketQuantity, 10);
      await createTicketType({
        eventId,
        name: 'Billet',
        priceFcfa,
        quantity,
      });
    }

    await rpcPublishExperience(eventId);
    return eventId;
  } catch (error) {
    throw new Error(parsePublishError(error));
  }
}
