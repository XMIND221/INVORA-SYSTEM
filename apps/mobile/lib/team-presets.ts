import type { AccessTypeItem } from '@/lib/access-types';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { normalizeCategorySlug } from '@/lib/creative-categories';
import { formatFcfa, FALCON_SCANNER_SEAT_FCFA, SECURITY_SCANNER_SEAT_FCFA } from '@/lib/invora-credits';
import type { TeamMission } from '@/types/event-team';
import type { TeamQuickPack, TeamRoleGroup } from '@/lib/team-role-groups';
import { TEAM_QUICK_PACKS, TEAM_ROLE_GROUPS } from '@/lib/team-role-groups';
import { TEAM_BADGE_CODES, teamBadgeLabel } from '@/lib/invora-supports';

export type TeamMissionOption = {
  mission: TeamMission;
  label: string;
  hint: string;
};

/** Poste Sécurité calé 1:1 sur un type d’accès invité de l’événement. */
export type SecurityTerrainOption = {
  accessTypeCode: string;
  accessTypeLabel: string;
  label: string;
  hint: string;
  mission: 'securite';
};

/** Libellé poste : « Sécurité » ou « Sécurité VIP », etc. */
export function securityLabelForAccessType(accessTypeLabel: string, accessTypeCode: string): string {
  const raw = (accessTypeLabel || accessTypeCode || '').trim();
  if (!raw) return 'Sécurité';
  const lower = raw.toLowerCase();
  if (lower === 'invité' || lower === 'invite' || lower === 'standard') return 'Sécurité';
  if (lower.startsWith('sécurité') || lower.startsWith('securite')) return raw;
  return `Sécurité ${raw}`;
}

/**
 * Options Équipe terrain = Sécurité only.
 * Un type d’accès invité → un poste Sécurité (tous les types, pas seulement qty > 0).
 * Les types configurés (enabled / qty) apparaissent en tête.
 */
export function securityTerrainOptionsFromAccessTypes(
  roles: AccessTypeItem[],
): SecurityTerrainOption[] {
  const priceHint = formatFcfa(SECURITY_SCANNER_SEAT_FCFA);
  const guests = roles.filter((r) => r.group === 'guest');
  const seen = new Set<string>();
  const ordered: AccessTypeItem[] = [];

  const push = (r: AccessTypeItem) => {
    const code = r.code.toLowerCase();
    if (seen.has(code)) return;
    seen.add(code);
    ordered.push(r);
  };

  // Configurés d’abord (actifs sur l’événement)
  for (const r of guests) {
    if (r.enabled || r.quantity > 0) push(r);
  }
  // Puis le reste du catalogue invité
  for (const r of guests) push(r);

  if (ordered.length === 0) {
    return [
      {
        accessTypeCode: 'standard',
        accessTypeLabel: 'Standard',
        label: 'Sécurité',
        hint: `Contrôle d’accès Jour J · ${priceHint}`,
        mission: 'securite',
      },
    ];
  }

  return ordered.map((r) => ({
    accessTypeCode: r.code,
    accessTypeLabel: r.label,
    label: securityLabelForAccessType(r.label, r.code),
    hint: `Poste ${r.label} · ${priceHint}`,
    mission: 'securite' as const,
  }));
}

/** Fusionne les postes déjà quotés (codes absents du catalogue). */
export function mergeSecurityOptionsWithQuotas(
  options: SecurityTerrainOption[],
  quotas: { accessTypeCode: string; accessTypeLabel: string }[],
): SecurityTerrainOption[] {
  const seen = new Set(options.map((o) => o.accessTypeCode.toLowerCase()));
  const extra: SecurityTerrainOption[] = [];
  for (const q of quotas) {
    const code = q.accessTypeCode.toLowerCase();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const isFal = code.startsWith('fal-');
    const falMatch = code.match(/^fal-0*(\d+)$/);
    const label = isFal
      ? falMatch
        ? `FALCON-${String(Number(falMatch[1])).padStart(2, '0')}`
        : q.accessTypeLabel || code.toUpperCase()
      : securityLabelForAccessType(q.accessTypeLabel, q.accessTypeCode);
    const priceHint = formatFcfa(isFal ? FALCON_SCANNER_SEAT_FCFA : SECURITY_SCANNER_SEAT_FCFA);
    extra.push({
      accessTypeCode: q.accessTypeCode,
      accessTypeLabel: q.accessTypeLabel || q.accessTypeCode,
      label,
      hint: isFal
        ? `Poste scanner établissement · ${priceHint}`
        : `Poste ${q.accessTypeLabel || q.accessTypeCode} · ${priceHint}`,
      mission: 'securite',
    });
  }
  return [...options, ...extra];
}

/** Postes établissement = FALCON-01 … FALCON-N (pas calés sur les tarifs). */
export function falconTerrainOptions(count = 5): SecurityTerrainOption[] {
  const priceHint = formatFcfa(FALCON_SCANNER_SEAT_FCFA);
  const n = Math.max(1, Math.min(20, count));
  return Array.from({ length: n }, (_, i) => {
    const index = i + 1;
    const code = `fal-${String(index).padStart(2, '0')}`;
    const label = `FALCON-${String(index).padStart(2, '0')}`;
    return {
      accessTypeCode: code,
      accessTypeLabel: label,
      label,
      hint: `Poste scanner établissement · ${priceHint}`,
      mission: 'securite' as const,
    };
  });
}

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

const MARIAGE_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'scanner', label: 'Scanner', hint: 'Contrôle des accès au Jour J' },
  { mission: 'accueil', label: 'Accueil', hint: 'Recevoir et guider les invités' },
  { mission: 'coordination', label: 'Coordination', hint: 'Wedding planner, familles, pilotage' },
  { mission: 'media', label: 'Photo & vidéo', hint: 'Photographe, vidéaste' },
  { mission: 'logistique', label: 'Prestataires', hint: 'Traiteur, décorateur, DJ…' },
];

const PRIVATE_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'scanner', label: 'Scanner', hint: 'Contrôle des accès au Jour J' },
  { mission: 'accueil', label: 'Accueil', hint: 'Recevoir les invités' },
  { mission: 'coordination', label: 'Coordination', hint: 'Comité, familles, pilotage' },
  { mission: 'media', label: 'Photo & vidéo', hint: 'Captation du moment' },
  { mission: 'logistique', label: 'Prestataires', hint: 'Traiteur, technique, aide' },
];

const SHOW_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'scanner', label: 'Scanner', hint: 'Scan des billets au Jour J' },
  { mission: 'accueil', label: 'Accueil', hint: 'Entrées et orientation' },
  { mission: 'coordination', label: 'Coordination', hint: 'Régie et pilotage' },
  { mission: 'securite', label: 'Sécurité', hint: 'Site et flux' },
  { mission: 'backstage', label: 'Backstage', hint: 'Artistes et loges' },
  { mission: 'media', label: 'Médias', hint: 'Presse et captation' },
];

const BUSINESS_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'scanner', label: 'Scanner', hint: 'Scan des badges au Jour J' },
  { mission: 'accueil', label: 'Accueil', hint: 'Inscription et orientation' },
  { mission: 'coordination', label: 'Coordination', hint: 'Comité et pilotage' },
  { mission: 'securite', label: 'Sécurité', hint: 'Site et flux' },
  { mission: 'media', label: 'Presse & com', hint: 'Relations presse' },
  { mission: 'logistique', label: 'Logistique', hint: 'Technique et salle' },
];

const SPORT_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'scanner', label: 'Scanner', hint: 'Entrées et tribunes' },
  { mission: 'accueil', label: 'Accueil', hint: 'Public et accès' },
  { mission: 'coordination', label: 'Coordination', hint: 'Direction de l\'événement' },
  { mission: 'securite', label: 'Sécurité', hint: 'Stewards et flux' },
  { mission: 'logistique', label: 'Terrain', hint: 'Matériel et logistique' },
];

const DEFAULT_MISSION_OPTIONS: TeamMissionOption[] = [
  { mission: 'scanner', label: 'Scanner', hint: 'Scan des accès au Jour J' },
  { mission: 'accueil', label: 'Accueil', hint: 'Entrées et orientation' },
  { mission: 'coordination', label: 'Coordination', hint: 'Pilotage global' },
  { mission: 'securite', label: 'Sécurité', hint: 'Surveillance et flux' },
  { mission: 'media', label: 'Médias', hint: 'Presse et captation' },
  { mission: 'logistique', label: 'Logistique', hint: 'Technique et terrain' },
];

/**
 * Hub Équipe terrain = Sécurité uniquement.
 * Les postes typés (VIP, Presse…) viennent de `securityTerrainOptionsFromAccessTypes`.
 */
export function equipeHubMissionOptions(
  _categorySlug?: CreativeCategorySlug | string,
): TeamMissionOption[] {
  return [
    {
      mission: 'securite',
      label: 'Sécurité',
      hint: `Contrôle d’accès Jour J · ${formatFcfa(SECURITY_SCANNER_SEAT_FCFA)}`,
    },
  ];
}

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
  if (code === 'organization') return 'Organisation/Staff';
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
