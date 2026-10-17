import {
  buildAccessTypesPayload,
  defaultVendrePriceForCode,
  participantTotals,
  vendreSellableTicketRoles,
  vendreTotalTicketStock,
} from '@/lib/access-types';
import { defaultVisibility, toStartsAtIso } from '@/lib/experience-validation';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { ensurePublishReady, formatPublishNetworkError } from '@/lib/publish-preflight';
import { ensurePublicEventCoverUrl } from '@/lib/ensure-public-event-cover';
import {
  rpcCreateExperience,
  rpcPublishExperience,
} from '@/services/experience.service';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { serializeCreateMetadataInDescription } from '@/lib/event-create-metadata';
import { finalizeEventGovernance } from '@/services/event-collaborators.service';

function buildDescription(draft: ExperienceCreateDraft): string {
  const parts = [draft.description.trim()];
  if (draft.categoryLabel.trim()) parts.unshift(`[${draft.categoryLabel.trim()}]`);
  if (draft.signatureMasterId) parts.push(`[signature:${draft.signatureMasterId}]`);
  if (draft.signatureMasterId === 'invora_card') parts.push('[invora_card:v1]');
  if (draft.signatureLineId) parts.push(`[line:${draft.signatureLineId}]`);
  if (draft.selectedSubStyleId) parts.push(`[substyle:${draft.selectedSubStyleId}]`);
  const body = parts.filter(Boolean).join('\n');
  return serializeCreateMetadataInDescription(draft, body);
}

function parsePublishError(error: unknown): string {
  const msg = getSupabaseMessage(error).toLowerCase();
  if (
    msg.includes('network request failed') ||
    msg.includes('fetch failed') ||
    msg.includes('failed to fetch')
  ) {
    return formatPublishNetworkError(error);
  }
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

  const { userId: sessionUserId } = await ensurePublishReady();
  if (sessionUserId !== organizerId) {
    throw new Error('Session invalide. Reconnectez-vous pour publier.');
  }

  try {
    const coverUrl = await ensurePublicEventCoverUrl(
      organizerId,
      draft.coverUri,
      draft.coverUrl,
    );

    const startsAt = toStartsAtIso(draft.date, draft.time);
    const totals = participantTotals(draft.participantRoles);
    const capacity =
      universe === 'inviter'
        ? totals.total || parseInt(draft.accessCount, 10) || undefined
        : vendreTotalTicketStock(draft.participantRoles) ||
          parseInt(draft.capacity, 10) ||
          parseInt(draft.ticketQuantity, 10) ||
          undefined;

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
      const { createTicketType } = await import('@/services/ticket-types.service');
      const sellable = vendreSellableTicketRoles(draft.participantRoles);
      if (sellable.length === 0) {
        throw new Error('Au moins un type de billet vendable est requis.');
      }
      for (let i = 0; i < sellable.length; i++) {
        const role = sellable[i];
        await createTicketType({
          eventId,
          code: role.code,
          name: role.label,
          priceFcfa: role.priceFcfa ?? defaultVendrePriceForCode(role.code),
          quantity: role.quantity,
          sortOrder: i,
        });
      }
    }

    await finalizeEventGovernance({
      eventId,
      managementMode: draft.managementMode ?? 'solo',
      pendingCollaborators: draft.pendingCollaborators ?? [],
    });

    if (universe === 'inviter') {
      const { reserveEventCredits, creditHoldUserMessage } = await import(
        '@/services/credit-reservation.service'
      );
      const { inviterBilledCredits, scannerSeatQuantity, teamBadgeQuantity } =
        await import('@/lib/invora-credits');
      const guestPlaces = (draft.participantRoles ?? [])
        .filter((role) => role.group === 'guest')
        .reduce((sum, role) => sum + Math.max(0, role.quantity), 0);
      const billed = inviterBilledCredits({
        guestPlaces,
        badgeQty: teamBadgeQuantity(draft.participantRoles),
        scannerQty: scannerSeatQuantity(draft.participantRoles),
      }).walletCredits;
      if (billed > 0) {
        const reserved = await reserveEventCredits(eventId, billed);
        const holdError = creditHoldUserMessage(reserved, billed);
        if (holdError) {
          throw new Error(holdError);
        }
      }
    }

    await rpcPublishExperience(eventId);
    return eventId;
  } catch (error) {
    throw new Error(parsePublishError(error));
  }
}
