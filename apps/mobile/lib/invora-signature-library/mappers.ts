import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { normalizeCategorySlug } from '@/lib/creative-categories';
import type { SupportDocumentKind } from '@/lib/invora-support-catalog';
import type { ExperienceUniverse } from '@/types/experience-create';
import { ACCESS_CARDS, TICKET_CARDS } from './roles';
import type { CardSpec, UniverseId } from './types';
import { UNIVERSES } from './universes';

const CATEGORY_TO_UNIVERSE: Record<CreativeCategorySlug, UniverseId> = {
  mariage: 'mariage',
  bapteme: 'bapteme',
  anniversaire: 'anniversaire',
  ceremonie_religieuse: 'ceremonie',
  gala_prive: 'gala',
  diner_prive: 'gala',
  cocktail_prive: 'gala',
  conference: 'business',
  seminaire: 'business',
  formation: 'entreprise',
  networking: 'business',
  gala: 'gala',
  lancement: 'entreprise',
  entreprise: 'entreprise',
  exposition: 'foire',
  concert: 'concert',
  festival: 'concert',
  spectacle: 'culturel',
  sport: 'sport',
  foire: 'foire',
  showcase: 'culturel',
  projection: 'culturel',
  soiree_payante: 'concert',
  evenement_culturel: 'culturel',
};

const INVITER_ACCESS_KEYS: Record<string, string> = {
  standard: 'invite',
  vip: 'vip',
  press: 'presse',
  staff: 'staff',
  famille: 'invite',
};

const VENDRE_TICKET_KEYS: Record<string, string> = {
  standard: 't-standard',
  vip: 't-vip',
  vvip: 't-vvip',
  backstage: 't-backstage',
  loge: 't-loge',
  press: 'presse',
  staff: 't-staff',
};

const TEAM_BADGE_KEYS: Record<string, string> = {
  organization: 'equipe',
  scanner: 'scanner',
  security: 'securite',
  press: 'presse',
  photographer: 'photographe',
  videographer: 'videaste',
  technician: 'technique',
  partner: 'partenaire',
  sponsor: 'sponsor',
  volunteer: 'benevole',
};

export function universeForCategory(slug: string): UniverseId {
  const normalized = normalizeCategorySlug(slug) as CreativeCategorySlug;
  return CATEGORY_TO_UNIVERSE[normalized] ?? 'entreprise';
}

export function universeForEvent(categorySlug: string) {
  const id = universeForCategory(categorySlug);
  return UNIVERSES[id];
}

export function resolveSpecKey(
  documentKind: SupportDocumentKind,
  accessCode: string,
  universe: ExperienceUniverse,
): string {
  if (documentKind === 'team_badge') {
    if (universe === 'vendre' && accessCode === 'staff') return 't-staff';
    return TEAM_BADGE_KEYS[accessCode] ?? 'equipe';
  }
  if (documentKind === 'ticket' || universe === 'vendre') {
    return VENDRE_TICKET_KEYS[accessCode] ?? 't-standard';
  }
  return INVITER_ACCESS_KEYS[accessCode] ?? 'invite';
}

export function resolveCardSpec(
  documentKind: SupportDocumentKind,
  accessCode: string,
  universe: ExperienceUniverse,
): CardSpec {
  const key = resolveSpecKey(documentKind, accessCode, universe);
  const pool = key.startsWith('t-') ? TICKET_CARDS : ACCESS_CARDS;
  return pool.find((s) => s.key === key) ?? pool[0];
}

export function documentKindForCard(
  universe: ExperienceUniverse,
  accessCode: string,
  opts?: { teamBadge?: boolean },
): SupportDocumentKind {
  if (opts?.teamBadge) return 'team_badge';
  if (universe === 'vendre') return 'ticket';
  return 'access_card';
}

export function structureLabelForSpec(spec: CardSpec): string {
  const familyLabels: Record<string, string> = {
    vertical: 'Pass vertical premium · perforation · QR sécurisé',
    glass: 'Carte verre · transparence · QR entrée',
    media: 'Badge média · photo titulaire · zones accréditées',
    prestige: 'Carte prestige · foil · accès privilégié',
    executive: 'Pass exécutif · badge équipe nominatif',
    operational: 'Carte opérationnelle · zones staff · QR actif',
    holographic: 'Billet holographique · expérience premium',
    access: 'Contrôle d\'accès · habilitation · QR sécurisé',
  };
  const base = familyLabels[spec.family] ?? 'Support INVORA signature';
  return `${spec.label} · ${base}`;
}
