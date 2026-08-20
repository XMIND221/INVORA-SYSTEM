import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { normalizeCategorySlug } from '@/lib/creative-categories';
import type { TeamMission } from '@/types/event-team';
import type { TeamQuickPack, TeamRoleGroup } from '@/lib/team-role-groups';
import { TEAM_QUICK_PACKS, TEAM_ROLE_GROUPS } from '@/lib/team-role-groups';
import { TEAM_BADGE_CODES, teamBadgeLabel } from '@/lib/invora-supports';

export type TeamMissionOption = {
  mission: TeamMission;
  label: string;
  hint: string;
};

/** Célébrations privées — mariage, baptême, anniversaire… */
const PRIVATE_SLUGS = new Set<CreativeCategorySlug>([
  'mariage',
  'bapteme',
  'anniversaire',
  'ceremonie_religieuse',
  'gala_prive',
  'diner_prive',
  'cocktail_prive',
]);

const SHOW_SLUGS = new Set<CreativeCategorySlug>([
  'concert',
  'festival',
  'spectacle',
  'showcase',
  'projection',
  'soiree_payante',
  'evenement_culturel',
]);

const BUSINESS_SLUGS = new Set<CreativeCategorySlug>([
  'conference',
  'seminaire',
  'formation',
  'networking',
  'entreprise',
  'lancement',
  'exposition',
  'foire',
  'gala',
]);

const PRIVATE_TEAM_CODES = ['organization', 'photographer', 'videographer', 'volunteer'] as const;

const MARIAGE_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'coordination', label: 'Organisation', hint: 'Wedding planner, familles, coordinateurs' },
  { mission: 'accueil', label: 'Accueil jour J', hint: 'Recevoir et guider les invités' },
  { mission: 'media', label: 'Photo & vidéo', hint: 'Photographe, vidéaste' },
  { mission: 'logistique', label: 'Prestataires', hint: 'Traiteur, décorateur, DJ…' },
];

const PRIVATE_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'coordination', label: 'Organisation', hint: 'Comité, familles, coordination' },
  { mission: 'accueil', label: 'Accueil', hint: 'Recevoir les invités' },
  { mission: 'media', label: 'Photo & vidéo', hint: 'Captation du moment' },
  { mission: 'logistique', label: 'Prestataires', hint: 'Traiteur, technique, aide' },
  { mission: 'custom', label: 'Autre', hint: 'Rôle libre' },
];

const SHOW_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'coordination', label: 'Production', hint: 'Régie et coordination' },
  { mission: 'accueil', label: 'Accueil public', hint: 'Entrées et orientation' },
  { mission: 'scanner', label: 'Poste scanner', hint: 'Device Jour J · scan billets (≠ membre équipe)' },
  { mission: 'securite', label: 'Sécurité', hint: 'Site et flux' },
  { mission: 'backstage', label: 'Backstage', hint: 'Artistes et loges' },
  { mission: 'media', label: 'Médias', hint: 'Presse et captation' },
];

const BUSINESS_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'coordination', label: 'Organisation', hint: 'Comité et pilotage' },
  { mission: 'accueil', label: 'Accueil', hint: 'Inscription et orientation' },
  { mission: 'scanner', label: 'Poste scanner', hint: 'Device Jour J · scan badges (≠ membre équipe)' },
  { mission: 'media', label: 'Presse & com', hint: 'Relations presse' },
  { mission: 'logistique', label: 'Logistique', hint: 'Technique et salle' },
];

const SPORT_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'coordination', label: 'Organisation', hint: 'Direction de l\'événement' },
  { mission: 'accueil', label: 'Accueil', hint: 'Public et accès' },
  { mission: 'scanner', label: 'Contrôle accès', hint: 'Entrées et tribunes' },
  { mission: 'securite', label: 'Sécurité', hint: 'Stewards et flux' },
  { mission: 'logistique', label: 'Terrain', hint: 'Matériel et logistique' },
];

const DEFAULT_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'coordination', label: 'Coordination', hint: 'Pilotage global' },
  { mission: 'accueil', label: 'Accueil', hint: 'Entrées et orientation' },
  { mission: 'scanner', label: 'Contrôle accès', hint: 'Scan des badges' },
  { mission: 'securite', label: 'Sécurité', hint: 'Surveillance et flux' },
  { mission: 'media', label: 'Médias', hint: 'Presse et captation' },
  { mission: 'logistique', label: 'Logistique', hint: 'Technique et terrain' },
  { mission: 'custom', label: 'Autre', hint: 'Rôle personnalisé' },
];

const PRIVATE_QUICK_PACKS: TeamQuickPack[] = [
  {
    id: 'org',
    label: 'Organisation',
    subtitle: 'Comité · coordination',
    quantities: { organization: 4 },
  },
  {
    id: 'media',
    label: 'Photo & vidéo',
    subtitle: 'Photographe · vidéaste',
    quantities: { photographer: 2, videographer: 1 },
  },
  {
    id: 'day',
    label: 'Jour J',
    subtitle: 'Bénévoles · aides',
    quantities: { volunteer: 4 },
  },
];

export function isPrivateCelebration(slug: CreativeCategorySlug | string | undefined): boolean {
  if (!slug) return false;
  return PRIVATE_SLUGS.has(normalizeCategorySlug(slug));
}

export function teamCodesForCategory(_categorySlug?: CreativeCategorySlug | string): string[] {
  return [...TEAM_BADGE_CODES];
}

export function teamMissionOptionsForCategory(
  categorySlug?: CreativeCategorySlug | string,
): TeamMissionOption[] {
  const slug = normalizeCategorySlug(String(categorySlug ?? 'entreprise'));
  if (slug === 'mariage') return MARIAGE_MISSION_OPTIONS;
  if (PRIVATE_SLUGS.has(slug)) return PRIVATE_MISSION_OPTIONS;
  if (SHOW_SLUGS.has(slug)) return SHOW_MISSION_OPTIONS;
  if (BUSINESS_SLUGS.has(slug)) return BUSINESS_MISSION_OPTIONS;
  if (slug === 'sport') return SPORT_MISSION_OPTIONS;
  return DEFAULT_MISSION_OPTIONS;
}

export function teamMissionSectionLabel(categorySlug?: CreativeCategorySlug | string): string {
  const slug = normalizeCategorySlug(String(categorySlug ?? ''));
  if (slug === 'mariage') return 'Rôle dans le mariage';
  if (slug === 'bapteme' || slug === 'ceremonie_religieuse') return 'Rôle dans la cérémonie';
  if (slug === 'anniversaire') return 'Rôle dans la fête';
  if (SHOW_SLUGS.has(slug)) return 'Rôle sur le show';
  if (BUSINESS_SLUGS.has(slug)) return 'Rôle dans l\'événement';
  if (slug === 'sport') return 'Rôle sur la rencontre';
  if (isPrivateCelebration(slug)) return 'Rôle dans l\'équipe';
  return 'Rôle';
}

export function teamIntroForCategory(categorySlug?: CreativeCategorySlug | string): string {
  const slug = normalizeCategorySlug(String(categorySlug ?? ''));
  if (slug === 'mariage') {
    return 'Enregistrez wedding planner, photographe, staff jour J… — sans jargon technique. Distribuez le badge ensuite.';
  }
  if (isPrivateCelebration(slug)) {
    return 'Enregistrez votre équipe et vos prestataires. Chaque personne reçoit un badge — distribuez quand vous voulez.';
  }
  if (SHOW_SLUGS.has(slug)) {
    return 'Production, accueil, sécurité, backstage… — rôles adaptés à votre show.';
  }
  if (BUSINESS_SLUGS.has(slug)) {
    return 'Organisation, accueil, presse, contrôle d\'accès — rôles pro pour votre événement.';
  }
  return 'Enregistrez un membre avec le rôle qui correspond à votre événement.';
}

export function teamRoleGroupsForCategory(_categorySlug?: CreativeCategorySlug | string): TeamRoleGroup[] {
  return TEAM_ROLE_GROUPS;
}

export function teamQuickPacksForCategory(categorySlug?: CreativeCategorySlug | string): TeamQuickPack[] {
  if (isPrivateCelebration(categorySlug)) return PRIVATE_QUICK_PACKS;
  return TEAM_QUICK_PACKS;
}

/** Libellés plus parlants pour les célébrations privées */
export function teamRoleLabelForCategory(
  code: string,
  categorySlug?: CreativeCategorySlug | string,
  fallback?: string,
): string {
  if (!isPrivateCelebration(categorySlug)) return fallback ?? code;

  const labels: Record<string, string> = {
    organization: teamBadgeLabel('organization'),
    photographer: teamBadgeLabel('photographer'),
    videographer: teamBadgeLabel('videographer'),
    volunteer: teamBadgeLabel('volunteer'),
  };
  return labels[code] ?? fallback ?? code;
}

export function teamPanelTitleForCategory(categorySlug?: CreativeCategorySlug | string): string {
  if (isPrivateCelebration(categorySlug)) return 'Équipe & prestataires';
  return 'Badges équipe';
}
