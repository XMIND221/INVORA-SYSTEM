import type { ImageSourcePropType } from 'react-native';

/** Pack ZIP (12) — couvertures « rideau » étape 1. Aucun filtre à ajouter. */

export type RideauLayout = 'wide' | 'tile';

export type RideauCoverMeta = {
  id: string;
  familyId: string;
  slug: string;
  title: string;
  typesCount: number;
  subtitleShort: string;
  subtitleLong: string;
  layout: RideauLayout;
  height: number;
  wide: ImageSourcePropType;
  tile: ImageSourcePropType;
};

export type RideauDef = Omit<RideauCoverMeta, 'wide' | 'tile'>;

const DEFS: RideauDef[] = [
  {
    id: '01',
    familyId: 'famille_ceremonies',
    slug: 'famille-celebrations',
    title: 'Famille & Célébrations',
    typesCount: 5,
    subtitleShort: 'Mariage · Baptême · +3',
    subtitleLong: 'Mariage · Baptême · Anniversaire · Baby shower · Communion',
    layout: 'wide',
    height: 214,
  },
  {
    id: '02',
    familyId: 'religion_spiritualite',
    slug: 'religion-spiritualite',
    title: 'Religion & Spiritualité',
    typesCount: 8,
    subtitleShort: 'Cérémonie · Veillée · +6',
    subtitleLong: 'Cérémonie religieuse · Conférence · Veillée · Retraite · Mawlid · Iftar',
    layout: 'tile',
    height: 190,
  },
  {
    id: '03',
    familyId: 'business_pro',
    slug: 'business-professionnel',
    title: 'Business & Professionnel',
    typesCount: 8,
    subtitleShort: 'Entreprise · Séminaire · +6',
    subtitleLong: 'Entreprise · Séminaire · Conférence · Formation · Networking',
    layout: 'tile',
    height: 190,
  },
  {
    id: '04',
    familyId: 'education_jeunesse',
    slug: 'education-jeunesse',
    title: 'Éducation & Jeunesse',
    typesCount: 7,
    subtitleShort: 'Scolaire · Concours · +5',
    subtitleLong: 'Journée scolaire · Concours · Remise de prix · Forum · Soutenance',
    layout: 'tile',
    height: 190,
  },
  {
    id: '05',
    familyId: 'prestige_prive',
    slug: 'prestige-prive',
    title: 'Prestige & Privé',
    typesCount: 7,
    subtitleShort: 'Gala · Dîner privé · +5',
    subtitleLong: 'Gala privé · Dîner privé · Soirée VIP · Réception · Cocktail',
    layout: 'tile',
    height: 190,
  },
  {
    id: '06',
    familyId: 'associations_communautes',
    slug: 'associations-communautes',
    title: 'Associations & Communautés',
    typesCount: 7,
    subtitleShort: 'Réunion · ONG · +5',
    subtitleLong: 'Réunion associative · Assemblée · Quartier · ONG · Coopérative',
    layout: 'tile',
    height: 190,
  },
  {
    id: '07',
    familyId: 'culture_tradition',
    slug: 'culture-tradition',
    title: 'Culture & Tradition',
    typesCount: 5,
    subtitleShort: 'Tradition · Soirée · +3',
    subtitleLong: 'Cérémonie traditionnelle · Soirée culturelle · Ressortissants · Patrimoine',
    layout: 'tile',
    height: 190,
  },
  {
    id: '08',
    familyId: 'institutionnel_officiel',
    slug: 'institutionnel-officiel',
    title: 'Institutionnel & Officiel',
    typesCount: 6,
    subtitleShort: 'Cérémonie · Inauguration · +4',
    subtitleLong: 'Cérémonie officielle · Inauguration · Diplomatique · Forum',
    layout: 'wide',
    height: 176,
  },
];

const BY_DEF: Record<string, RideauDef> = Object.fromEntries(DEFS.map((d) => [d.familyId, d]));
BY_DEF.ceremonies_famille = BY_DEF.famille_ceremonies;

export const RIDEAU_FAMILY_ORDER = DEFS.map((d) => d.familyId);

const layoutCache: Record<string, ImageSourcePropType> = {};

function resolvedFamilyId(familyId: string): string {
  return BY_DEF[familyId]?.familyId ?? familyId;
}

/** Un PNG à la fois — wide et tile ne se chargent pas ensemble. */
function loadRideauLayout(familyId: string, layout: RideauLayout): ImageSourcePropType | undefined {
  const wide = layout === 'wide';
  switch (familyId) {
    case 'famille_ceremonies':
    case 'ceremonies_famille':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-01-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-01-tile.png');
    case 'religion_spiritualite':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-02-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-02-tile.png');
    case 'business_pro':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-03-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-03-tile.png');
    case 'education_jeunesse':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-04-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-04-tile.png');
    case 'prestige_prive':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-05-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-05-tile.png');
    case 'associations_communautes':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-06-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-06-tile.png');
    case 'culture_tradition':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-07-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-07-tile.png');
    case 'institutionnel_officiel':
      return wide
        ? require('@/assets/mother-cards/famille-celebrations/mariage/rideau-08-wide.png')
        : require('@/assets/mother-cards/famille-celebrations/mariage/rideau-08-tile.png');
    default:
      return undefined;
  }
}

export function rideauFamilyDef(familyId: string): RideauDef | undefined {
  return BY_DEF[familyId];
}

export function rideauCoverSource(familyId: string, layout: RideauLayout): ImageSourcePropType | undefined {
  const id = resolvedFamilyId(familyId);
  const key = `${id}:${layout}`;
  const cached = layoutCache[key];
  if (cached) return cached;
  const loaded = loadRideauLayout(id, layout);
  if (!loaded) return undefined;
  layoutCache[key] = loaded;
  return loaded;
}

export function rideauCoverForFamily(familyId: string): RideauCoverMeta | undefined {
  const def = BY_DEF[familyId];
  if (!def) return undefined;
  const wide = rideauCoverSource(def.familyId, 'wide');
  const tile = rideauCoverSource(def.familyId, 'tile');
  if (!wide || !tile) return undefined;
  return { ...def, wide, tile };
}

export function rideauCoverModules(): unknown[] {
  return RIDEAU_FAMILY_ORDER.flatMap((id) => {
    const wide = rideauCoverSource(id, 'wide');
    const tile = rideauCoverSource(id, 'tile');
    return [wide, tile].filter(Boolean);
  });
}

export type RideauGridRow =
  | { kind: 'wide'; familyId: string; index: number }
  | { kind: 'pair'; familyIds: [string, string]; indices: [number, number] };

/** 01 wide, 02–07 paires, 08 wide. */
export function rideauGridRows(familyIds: string[]): RideauGridRow[] {
  const set = new Set(familyIds);
  const ordered = [
    ...RIDEAU_FAMILY_ORDER.filter((id) => set.has(id)),
    ...familyIds.filter((id) => !RIDEAU_FAMILY_ORDER.includes(id)),
  ];
  if (ordered.length === 0) return [];
  const rows: RideauGridRow[] = [];
  rows.push({ kind: 'wide', familyId: ordered[0], index: 0 });
  const lastIdx = ordered.length - 1;
  let i = 1;
  while (i < lastIdx) {
    const next = ordered[i + 1];
    if (i + 1 < lastIdx && next) {
      rows.push({ kind: 'pair', familyIds: [ordered[i], next], indices: [i, i + 1] });
      i += 2;
    } else {
      rows.push({ kind: 'wide', familyId: ordered[i], index: i });
      i += 1;
    }
  }
  if (lastIdx > 0) {
    rows.push({ kind: 'wide', familyId: ordered[lastIdx], index: lastIdx });
  }
  return rows;
}
