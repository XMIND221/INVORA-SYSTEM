import type { ImageSourcePropType } from 'react-native';
import { INVORA_PALETTE, type InvoraFamilyId } from '@/design/palettes';
import { packMotherCardCoverUri } from '@/lib/mother-cards/resolve-asset-uri';

/** Pack ZIP cartes-glass — fonds officiels, sans rooftop. */

export type GlassFamilyId =
  | 'famille_ceremonies'
  | 'religion_spiritualite'
  | 'business_pro'
  | 'education_jeunesse'
  | 'prestige_prive'
  | 'associations_communautes'
  | 'culture_tradition'
  | 'institutionnel_officiel';

export type GlassVerre = 'nuit' | 'perle';

export type GlassCoverPair = {
  familyId: GlassFamilyId;
  slug: string;
  title: string;
  verre: GlassVerre;
  annonce: string;
  accent: string;
  badgeInk: string;
  teinte: string;
  serif: boolean;
  tile: ImageSourcePropType;
  wide: ImageSourcePropType;
};

function glassMaterial(id: 'nuit' | 'perle') {
  const glass = INVORA_PALETTE.glassBases[id];
  return {
    base: glass.base,
    ink: glass.text,
    sub: glass.textSecondary,
    chip: glass.chip.fill,
    chipBd: glass.chip.border,
    plaque: glass.glassFill.stops.map((stop) => stop.color) as [string, string, string],
    gbd: glass.glassBorder,
  };
}

export const GLASS_THEME = {
  nuit: glassMaterial('nuit'),
  perle: glassMaterial('perle'),
};

type GlassDef = Omit<GlassCoverPair, 'tile' | 'wide'>;

const PALETTE_FAMILY: Record<GlassFamilyId, InvoraFamilyId> = {
  famille_ceremonies: 'famille',
  religion_spiritualite: 'religion',
  business_pro: 'business',
  education_jeunesse: 'education',
  prestige_prive: 'prestige',
  associations_communautes: 'associations',
  culture_tradition: 'culture',
  institutionnel_officiel: 'institution',
};

function officialFamily(id: GlassFamilyId) {
  const family = INVORA_PALETTE.families[PALETTE_FAMILY[id]];
  return {
    verre: family.defaultGlass,
    annonce: family.announce,
    accent: family.accentText,
    badgeInk: family.dateDiscText,
    teinte: family.tint,
  };
}

const DEFS: GlassDef[] = [
  { familyId: 'famille_ceremonies', slug: 'famille-celebrations', title: 'Famille & Célébrations', serif: true, ...officialFamily('famille_ceremonies') },
  { familyId: 'religion_spiritualite', slug: 'religion-spiritualite', title: 'Religion & Spiritualité', serif: true, ...officialFamily('religion_spiritualite') },
  { familyId: 'business_pro', slug: 'business-professionnel', title: 'Business & Professionnel', serif: false, ...officialFamily('business_pro') },
  { familyId: 'education_jeunesse', slug: 'education-jeunesse', title: 'Éducation & Jeunesse', serif: false, ...officialFamily('education_jeunesse') },
  { familyId: 'prestige_prive', slug: 'prestige-prive', title: 'Prestige & Privé', serif: true, ...officialFamily('prestige_prive') },
  { familyId: 'associations_communautes', slug: 'associations-communautes', title: 'Associations & Communautés', serif: false, ...officialFamily('associations_communautes') },
  { familyId: 'culture_tradition', slug: 'culture-tradition', title: 'Culture & Tradition', serif: true, ...officialFamily('culture_tradition') },
  { familyId: 'institutionnel_officiel', slug: 'institutionnel-officiel', title: 'Institutionnel & Officiel', serif: false, ...officialFamily('institutionnel_officiel') },
];

export type GlassFormat = 'story' | 'post' | 'lien';

export function glassFormatForSize(width: number, height: number): GlassFormat {
  if (width / Math.max(height, 1) >= 1.25) return 'lien';
  if (height / Math.max(width, 1) >= 1.45) return 'story';
  return 'post';
}

export function glassTitleSize(length: number, format: GlassFormat, serif: boolean): number {
  const L = Math.max(0, length);
  let size = serif
    ? L > 32
      ? 84
      : L > 24
        ? 96
        : L > 16
          ? 110
          : 128
    : L > 32
      ? 68
      : L > 24
        ? 76
        : L > 16
          ? 88
          : 100;
  if (format === 'post') size *= 0.76;
  if (format === 'lien') size *= 0.5;
  return size;
}

const MONTHS_BADGE = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];
const MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const DAYS_FR = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

export type GlassDateParts = {
  chip: string;
  badgeBig: string;
  badgeSmall: string;
  dateFr: string;
  time: string;
};

export function glassDateParts(
  startsAt?: string | null,
  timeLabel?: string | null,
): GlassDateParts | null {
  const raw = startsAt?.trim();
  if (!raw) return timeLabel?.trim()
    ? { chip: '', badgeBig: '', badgeSmall: '', dateFr: '', time: timeLabel.trim() }
    : null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  const dd = d.getDate();
  const mm = d.getMonth();
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return {
    chip: `${String(dd).padStart(2, '0')}.${String(mm + 1).padStart(2, '0')}.${yyyy}`,
    badgeBig: String(dd),
    badgeSmall: MONTHS_BADGE[mm] ?? '',
    dateFr: `${DAYS_FR[d.getDay()]} ${dd} ${MONTHS_FR[mm]}`,
    time: timeLabel?.trim() || `${hh}:${min}`,
  };
}

function loadGlassPair(familyId: GlassFamilyId): { tile: ImageSourcePropType; wide: ImageSourcePropType } | undefined {
  switch (familyId) {
    case 'famille_ceremonies':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-01-famille-celebrations-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-01-famille-celebrations-wide.png'),
      };
    case 'religion_spiritualite':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-02-religion-spiritualite-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-02-religion-spiritualite-wide.png'),
      };
    case 'business_pro':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-03-business-professionnel-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-03-business-professionnel-wide.png'),
      };
    case 'education_jeunesse':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-04-education-jeunesse-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-04-education-jeunesse-wide.png'),
      };
    case 'prestige_prive':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-05-prestige-prive-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-05-prestige-prive-wide.png'),
      };
    case 'associations_communautes':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-06-associations-communautes-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-06-associations-communautes-wide.png'),
      };
    case 'culture_tradition':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-07-culture-tradition-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-07-culture-tradition-wide.png'),
      };
    case 'institutionnel_officiel':
      return {
        tile: require('@/assets/venue-social/cartes-glass/cover-08-institutionnel-officiel-tile.png'),
        wide: require('@/assets/venue-social/cartes-glass/cover-08-institutionnel-officiel-wide.png'),
      };
    default:
      return undefined;
  }
}

const pairCache: Partial<Record<GlassFamilyId, { tile: ImageSourcePropType; wide: ImageSourcePropType }>> = {};

function glassPair(familyId: GlassFamilyId) {
  const cached = pairCache[familyId];
  if (cached) return cached;
  const loaded = loadGlassPair(familyId);
  if (!loaded) return undefined;
  pairCache[familyId] = loaded;
  return loaded;
}

const SLUG_FAMILY: Record<string, GlassFamilyId> = {
  mariage: 'famille_ceremonies',
  bapteme: 'famille_ceremonies',
  anniversaire: 'famille_ceremonies',
  baby_shower: 'famille_ceremonies',
  communion: 'famille_ceremonies',
  ceremonie_religieuse: 'religion_spiritualite',
  conference: 'business_pro',
  seminaire: 'business_pro',
  formation: 'business_pro',
  networking: 'business_pro',
  entreprise: 'business_pro',
  gala_prive: 'prestige_prive',
  diner_prive: 'prestige_prive',
  cocktail_prive: 'prestige_prive',
  gala: 'prestige_prive',
  lancement: 'business_pro',
  evenement_culturel: 'culture_tradition',
  exposition: 'culture_tradition',
  concert: 'culture_tradition',
  festival: 'culture_tradition',
  spectacle: 'culture_tradition',
  sport: 'associations_communautes',
  foire: 'associations_communautes',
  showcase: 'culture_tradition',
  projection: 'culture_tradition',
  soiree_payante: 'prestige_prive',
};

export function glassCoverForFamily(familyId: string): GlassCoverPair | undefined {
  const def = DEFS.find((d) => d.familyId === familyId);
  if (!def) return undefined;
  const imgs = glassPair(def.familyId);
  if (!imgs) return undefined;
  return { ...def, ...imgs };
}

function familyIdFromV1Catalog(slug: string): GlassFamilyId | undefined {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { invoraV1FamiliesForInviter } = require('@/lib/invora-v1-families') as {
      invoraV1FamiliesForInviter: () => { id: string; variants: { slug: string }[] }[];
    };
    for (const family of invoraV1FamiliesForInviter()) {
      if (!family.variants.some((v) => v.slug === slug)) continue;
      if (DEFS.some((d) => d.familyId === family.id)) return family.id as GlassFamilyId;
    }
  } catch {
    // ignore
  }
  return undefined;
}

export function glassCoverForCategorySlug(slug: string | null | undefined): GlassCoverPair | undefined {
  const key = (slug ?? '').trim();
  if (!key) return glassCoverForFamily('famille_ceremonies');
  const family =
    SLUG_FAMILY[key] ??
    DEFS.find((d) => d.slug === key || d.familyId === key)?.familyId ??
    familyIdFromV1Catalog(key);
  return glassCoverForFamily(family ?? 'famille_ceremonies');
}

export function glassCoverModules(): unknown[] {
  return DEFS.flatMap((d) => {
    const pair = glassPair(d.familyId);
    return pair ? [pair.tile, pair.wide] : [];
  });
}

export function glassTileModules(): unknown[] {
  return DEFS.map((d) => glassPair(d.familyId)?.tile).filter(Boolean);
}

export function glassWideModules(): unknown[] {
  return DEFS.map((d) => glassPair(d.familyId)?.wide).filter(Boolean);
}

export function glassCoverUriForSlug(slug?: string | null): string {
  const glass = glassCoverForCategorySlug(slug);
  const mod = glass?.wide ?? glass?.tile;
  return mod ? packMotherCardCoverUri(mod) : '';
}

export function glassCoverUri(mod: unknown): string {
  return packMotherCardCoverUri(mod);
}
