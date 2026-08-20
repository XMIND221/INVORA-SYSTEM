import type { AccessPassConfig, PassType } from './types';
import { PRESTIGE_TIERS } from './prestige-theme';

/** Ordre catalogue officiel — identique au ZIP `PASS_ORDER`. */
export const PASS_ORDER: PassType[] = [
  'invite',
  'famille',
  'vip',
  'vvip',
  'participant',
  'presse',
  'photographe',
  'videaste',
  'staff',
  'organisation',
  'scanner',
  'securite',
  'benevole',
  'technique',
  'sponsor',
  'partenaire',
  'conferencier',
  'formateur',
  'jury',
  'autorite',
];

/**
 * Jetons de style — ZIP `access-prestige-palette-main` (`TIERS` dans AccessCard.tsx).
 */
export const PASS_CONFIG: Record<PassType, AccessPassConfig> = Object.fromEntries(
  PASS_ORDER.map((type) => {
    const t = PRESTIGE_TIERS[type];
    return [
      type,
      {
        label: t.label,
        tier: t.sub,
        tagline: t.privilege,
        bgColors: [t.bgColors[0], t.bgColors[2]],
        fg: '#ffffff',
        sub: 'rgba(255,255,255,0.55)',
        accent: t.accent,
        chipBg: t.accentSoft,
        chipFg: t.accent,
        chipBorder: `${t.accent}55`,
        qrRing: t.accent,
        serial: t.initials,
        gate: t.zone,
      } satisfies AccessPassConfig,
    ];
  }),
) as Record<PassType, AccessPassConfig>;

/** Alias FR/EN + codes catalogue (`access-types.ts`) → `PassType` officiel. */
const RESOLVE_ALIASES: Record<string, PassType> = {
  invite: 'invite',
  invité: 'invite',
  invite_guest: 'invite',
  guest: 'invite',
  standard: 'invite',
  classique: 'invite',
  famille: 'famille',
  family: 'famille',
  vvip: 'vvip',
  'v.v.i.p': 'vvip',
  ultra: 'vvip',
  vip: 'vip',
  'v.i.p': 'vip',
  participant: 'participant',
  general: 'participant',
  standard_ticket: 'participant',
  presse: 'presse',
  press: 'presse',
  media: 'presse',
  média: 'presse',
  photographe: 'photographe',
  photographer: 'photographe',
  photo: 'photographe',
  videaste: 'videaste',
  vidéaste: 'videaste',
  videographer: 'videaste',
  video: 'videaste',
  vidéo: 'videaste',
  staff: 'staff',
  equipe: 'staff',
  équipe: 'staff',
  crew: 'staff',
  organisation: 'organisation',
  organization: 'organisation',
  org: 'organisation',
  scanner: 'scanner',
  reception: 'scanner',
  réception: 'scanner',
  accueil: 'scanner',
  securite: 'securite',
  sécurité: 'securite',
  security: 'securite',
  secu: 'securite',
  sécu: 'securite',
  benevole: 'benevole',
  bénévole: 'benevole',
  volunteer: 'benevole',
  technique: 'technique',
  technician: 'technique',
  tech: 'technique',
  sponsor: 'sponsor',
  partenaire: 'partenaire',
  partner: 'partenaire',
  conferencier: 'conferencier',
  conférencier: 'conferencier',
  speaker: 'conferencier',
  keynote: 'conferencier',
  intervenant: 'conferencier',
  formateur: 'formateur',
  trainer: 'formateur',
  instructor: 'formateur',
  jury: 'jury',
  judge: 'jury',
  autorite: 'autorite',
  autorité: 'autorite',
  authority: 'autorite',
  officiel: 'autorite',
  official: 'autorite',
  artist: 'vip',
  artiste: 'vip',
  backstage: 'technique',
  loge: 'vip',
};

function normalizeLabel(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

/**
 * Résout un libellé libre ou un code catalogue (`access-types.ts`) vers le
 * `PassType` officiel du studio. Insensible aux accents/casse. Retombe sur
 * `"invite"` si rien ne correspond.
 */
export function resolveAccessPassType(labelOrCode: string): PassType {
  const raw = (labelOrCode ?? '').toString();
  if (!raw.trim()) return 'invite';

  const normalized = normalizeLabel(raw);
  const withoutAccents = normalized.replace(/_/g, '');

  if (normalized in RESOLVE_ALIASES) return RESOLVE_ALIASES[normalized];
  if (withoutAccents in RESOLVE_ALIASES) return RESOLVE_ALIASES[withoutAccents];

  for (const [alias, type] of Object.entries(RESOLVE_ALIASES)) {
    if (normalized.includes(alias) || alias.includes(normalized)) return type;
  }

  return 'invite';
}
