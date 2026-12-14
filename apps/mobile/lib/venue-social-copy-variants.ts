import {
  DEFAULT_VENUE_SOCIAL_INVITE,
  publicUrlLabel,
  venueSocialOffreText,
  type VenueSocialCopy,
  type VenueSocialLive,
} from './venue-social-constellations';

export type VenueSocialAtmosphere = {
  id: string;
  veil: readonly [string, string, string];
  wash: readonly [string, string];
  landVeil: readonly [string, string];
};

/** Ambiance visible — une par variante, même photo utilisateur. */
export const VENUE_SOCIAL_ATMOSPHERES: readonly VenueSocialAtmosphere[] = [
  {
    id: 'nuit',
    veil: ['rgba(11,14,19,0.55)', 'rgba(11,14,19,0.35)', 'rgba(11,14,19,0.96)'],
    wash: ['transparent', 'rgba(228,112,58,0.38)'],
    landVeil: ['rgba(11,14,19,0.35)', '#0B0E13'],
  },
  {
    id: 'or',
    veil: ['rgba(28,20,6,0.42)', 'rgba(36,24,8,0.38)', 'rgba(12,9,4,0.96)'],
    wash: ['transparent', 'rgba(157,136,230,0.58)'],
    landVeil: ['rgba(40,28,8,0.45)', '#120E06'],
  },
  {
    id: 'braise',
    veil: ['rgba(32,10,6,0.48)', 'rgba(48,14,8,0.40)', 'rgba(14,6,4,0.96)'],
    wash: ['transparent', 'rgba(228,112,58,0.64)'],
    landVeil: ['rgba(50,14,8,0.48)', '#140604'],
  },
  {
    id: 'ivoire',
    veil: ['rgba(18,14,12,0.38)', 'rgba(24,18,14,0.42)', 'rgba(10,8,7,0.94)'],
    wash: ['transparent', 'rgba(255,232,212,0.34)'],
    landVeil: ['rgba(30,22,16,0.40)', '#100C0A'],
  },
  {
    id: 'emeraude',
    veil: ['rgba(6,20,16,0.50)', 'rgba(8,28,22,0.40)', 'rgba(4,12,10,0.96)'],
    wash: ['transparent', 'rgba(46,160,120,0.46)'],
    landVeil: ['rgba(8,28,22,0.46)', '#06100E'],
  },
  {
    id: 'indigo',
    veil: ['rgba(8,10,28,0.52)', 'rgba(12,14,40,0.42)', 'rgba(6,6,16,0.96)'],
    wash: ['transparent', 'rgba(90,120,220,0.44)'],
    landVeil: ['rgba(12,14,40,0.48)', '#080814'],
  },
  {
    id: 'rose',
    veil: ['rgba(28,8,16,0.50)', 'rgba(40,12,22,0.40)', 'rgba(14,6,10,0.96)'],
    wash: ['transparent', 'rgba(212,100,140,0.46)'],
    landVeil: ['rgba(40,12,22,0.48)', '#12060A'],
  },
];

export type VenueSocialLook = {
  copy: VenueSocialCopy;
  atmosphere: VenueSocialAtmosphere;
  coverShift: number;
};

function cityLabel(live: VenueSocialLive): string | null {
  const place = live.place?.trim();
  if (!place) return null;
  const parts = place.split(' · ').map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] ?? place;
}

function buildInvitationVariants(live: VenueSocialLive): string[] {
  const name = live.title.trim() || 'Établissement';
  const city = cityLabel(live);
  const accessCount = live.accessOffers.length;
  const variants = [
    DEFAULT_VENUE_SOCIAL_INVITE,
    city ? `vous accueille à ${city}` : `vous accueille sur INVORA`,
    `découvrez ${name} sur INVORA`,
    accessCount > 1
      ? `${accessCount} accès vous attendent`
      : accessCount === 1
        ? 'un accès vous attend'
        : 'réservez votre accès sur INVORA',
    `vivez l'expérience ${name}`,
    city ? `retrouvez-nous à ${city}` : 'retrouvez-nous sur INVORA',
    "ouvrez la porte de l'événement",
  ];
  return [...new Set(variants.map((line) => line.trim()).filter(Boolean))];
}

/** Libellé bouton = lien public vers la vitrine (sans https). */
export function venueSocialLinkCta(live: VenueSocialLive): string {
  return publicUrlLabel(live.discoveryUrl);
}

export function venueSocialCopyVariants(live: VenueSocialLive): VenueSocialCopy[] {
  const link = venueSocialLinkCta(live);
  const offre = venueSocialOffreText(live.accessOffers) || live.offerLabel || '';
  return buildInvitationVariants(live).map((invitation) => ({
    invitation,
    nom: live.title,
    lieu: live.place ?? '',
    offre,
    cta: link,
  }));
}

export function venueSocialVariantCount(live: VenueSocialLive): number {
  return venueSocialCopyVariants(live).length;
}

function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function venueSocialCopyAt(live: VenueSocialLive, index: number): VenueSocialCopy {
  return venueSocialLookAt(live, index).copy;
}

export function venueSocialAtmosphereAt(index: number): VenueSocialAtmosphere {
  const list = VENUE_SOCIAL_ATMOSPHERES;
  return list[wrapIndex(index, list.length)]!;
}

/** Variante complète : texte + photo (décalage galerie) + voile couleur. */
export function venueSocialLookAt(live: VenueSocialLive, index: number): VenueSocialLook {
  const variants = venueSocialCopyVariants(live);
  const fallbackCopy: VenueSocialCopy = {
    invitation: DEFAULT_VENUE_SOCIAL_INVITE,
    nom: live.title,
    lieu: live.place ?? '',
    offre: venueSocialOffreText(live.accessOffers) || live.offerLabel || '',
    cta: venueSocialLinkCta(live),
  };
  const safe = wrapIndex(index, Math.max(variants.length, 1));
  return {
    copy: variants[safe] ?? fallbackCopy,
    atmosphere: venueSocialAtmosphereAt(safe),
    coverShift: safe,
  };
}
