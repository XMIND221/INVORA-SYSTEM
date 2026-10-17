import type { HubSectionId } from '@/lib/event-os-hub-sections';
import type { HubModuleId } from '@/lib/invora-role-taxonomy';

/** Section communication → studio (VENDRE). INVITER : route via hubSectionRoute → mes-acces/distribute. */
const SECTION_MODULE_MAP: Partial<Record<HubSectionId, HubModuleId>> = {
  overview: 'overview',
  'mes-acces': 'mes-acces',
  sales: 'wallet',
  invitations: 'invitations',
  invites: 'mes-acces',
  tickets: 'billets',
  badges: 'mes-acces',
  pass: 'pass-digitaux',
  participants: 'mes-acces',
  team: 'equipe',
  scanner: 'scanner-share',
  partners: 'partenaires',
  revenue: 'wallet',
  stats: 'statistiques',
  communication: 'studio',
  supports: 'supports',
  settings: 'parametres',
  'plan-de-salle': 'plan-de-salle',
};

export function hubSectionToModule(sectionId: HubSectionId): HubModuleId | null {
  return SECTION_MODULE_MAP[sectionId] ?? null;
}
