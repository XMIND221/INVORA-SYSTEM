import { publishExperienceFromMobile } from '@/services/experience-publish.service';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export type MotherCardResult = {
  eventId: string;
  universe: 'inviter' | 'vendre';
};

/**
 * Crée la Mother Card et provisionne automatiquement :
 * hub, wallet, QR, supports, rôles, accès.
 */
export async function createMotherCard(
  draft: ExperienceCreateDraft,
  organizerId: string,
): Promise<MotherCardResult> {
  const eventId = await publishExperienceFromMobile(draft, organizerId);
  return {
    eventId,
    universe: draft.universe ?? 'inviter',
  };
}
