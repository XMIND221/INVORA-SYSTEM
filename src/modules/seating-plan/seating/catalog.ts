// @ts-nocheck
/* INVORA · Plan de salle — dimensions physiques et catalogues (dispositions, zones, lieux, espacements). */
import type { LayoutDef, LayoutId, SetZoneId, SpacingId, VenueDef, ZoneDef, ZoneId } from './types';

/** Dimensions réelles en mètres. */
export const DIM = {
  chairW: 0.46, chairD: 0.44, clearance: 0.12, pitch: 0.62, rectDepth: 0.9, uDepth: 0.7, corner: 0.06,
  rowSeat: 0.56, rowPitch: 0.95, rowLabel: 0.7, aisle: 1.1, blockMax: 14,
  classSeat: 0.66, classRow: 1.6, classDepth: 0.45,
  standD: 0.4, cocktailR: 0.36,
  groupGap: 1.2, zoneGap: 1.5, zoneLabel: 0.8,
  arcSeat: 0.56, arcRow: 0.95, levelGap: 2.6, logeOffset: 2.4, arcZoneGap: 1.2
} as const;

/** Bord de table → centre de chaise. */
export const SEAT_OFF = DIM.clearance + DIM.chairD / 2;
/** Marge extérieure d'un groupe autour de sa table. */
export const EXT = SEAT_OFF + DIM.chairD / 2 + 0.04;
export const HALF_DIAG = Math.hypot(DIM.chairW, DIM.chairD) / 2;

/** Échelle en px par mètre : taille maximale, plancher lisible (chaise ≈ 11 px), plancher absolu (vue d'ensemble), plafond du zoom. */
export const SCALE = { max: 84, read: 24, floor: 5, top: 170 } as const;
export const GUESTS = { min: 1, max: 3000, def: 120 } as const;

export const ZONES: ZoneDef[] = [
  { id: 'vip', label: 'VIP' },
  { id: 'loge', label: 'Loges', layouts: ['italian'] },
  { id: 'presse', label: 'Presse' },
  { id: 'pmr', label: 'PMR', hint: 'Personnes à mobilité réduite' },
  { id: 'std', label: 'Standard', computed: true }
];
export const ZONE_BY = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<ZoneId, ZoneDef>;
/** Ordre de placement : VIP au plus près de la scène. */
export const PLACE_ORDER: ZoneId[] = ['vip', 'presse', 'pmr', 'std'];
export const SET_ZONES: SetZoneId[] = ['vip', 'loge', 'presse', 'pmr'];

const TABLES = (def: number, max = 120) => ({ label: 'Tables', min: 1, max, def });

export const LAYOUTS: LayoutDef[] = [
  { id: 'round', label: 'Table ronde', short: 'Ronde', kind: 'grid', core: true, front: null, noun: ['table ronde', 'tables rondes'],
    per: { label: 'Places par table', min: 2, max: 16, def: 8 }, count: TABLES(3) },
  { id: 'rect', label: 'Table rectangulaire', short: 'Rectangulaire', kind: 'grid', core: true, front: null, noun: ['table rectangulaire', 'tables rectangulaires'],
    per: { label: 'Places par table', min: 4, max: 20, def: 10 }, count: TABLES(6) },
  { id: 'square', label: 'Table carrée', short: 'Carrée', kind: 'grid', core: true, front: null, noun: ['table carrée', 'tables carrées'],
    per: { label: 'Places par table', min: 4, max: 16, def: 4 }, count: TABLES(4) },
  { id: 'u', label: 'Disposition en U', short: 'En U', kind: 'grid', core: true, front: 'Écran', noun: ['ensemble en U', 'ensembles en U'],
    per: { label: 'Places par U', min: 6, max: 40, def: 20 }, count: { label: 'Ensembles en U', min: 1, max: 6, def: 1 } },
  { id: 'rows', label: 'Disposition en rangées', short: 'Rangées', kind: 'rows', core: true, front: 'Scène',
    per: { label: 'Sièges par rangée', min: 1, max: 60, def: 12 }, count: { label: 'Rangées', min: 1, max: 60, def: 5 } },
  { id: 'none', label: 'Sans table', short: 'Sans table', kind: 'rows', core: true, front: 'Scène',
    per: null, count: { label: 'Sièges', min: 1, max: GUESTS.max, def: 30 } },
  { id: 'cabaret', label: 'Cabaret', short: 'Cabaret', kind: 'grid', core: false, front: 'Scène', noun: ['table cabaret', 'tables cabaret'],
    per: { label: 'Places par table', min: 3, max: 10, def: 6 }, count: TABLES(6) },
  { id: 'imperial', label: 'Banquet impérial', short: 'Impérial', kind: 'grid', core: false, front: 'Scène', noun: ['table impériale', 'tables impériales'],
    per: { label: 'Places par table', min: 12, max: 60, def: 30 }, count: TABLES(2, 10) },
  { id: 'classe', label: 'Salle de classe', short: 'Classe', kind: 'rows', core: false, front: 'Écran',
    per: { label: 'Places par rangée', min: 2, max: 30, def: 12 }, count: { label: 'Rangées', min: 1, max: 40, def: 6 } },
  { id: 'cocktail', label: 'Cocktail', short: 'Cocktail', kind: 'grid', core: false, front: 'Bar', noun: ['mange-debout', 'mange-debout'],
    per: { label: 'Invités par mange-debout', min: 2, max: 8, def: 4 }, count: { label: 'Mange-debout', min: 1, max: 150, def: 10 } },
  { id: 'amphi', label: 'Amphithéâtre', short: 'Amphi', kind: 'arc', core: false, front: 'Scène', per: null, count: null },
  { id: 'italian', label: "Théâtre à l'italienne", short: "À l'italienne", kind: 'arc', core: false, front: 'Scène', per: null, count: null,
    balconies: { label: 'Balcons', min: 0, max: 3, def: 2 } }
];
export const LAYOUT_BY = Object.fromEntries(LAYOUTS.map((l) => [l.id, l])) as Record<LayoutId, LayoutDef>;
export const LAYOUT_IDS = LAYOUTS.map((l) => l.id);

export const SPACING: { id: SpacingId; label: string; hint: string }[] = [
  { id: 'auto', label: 'Auto', hint: 'Répartit les groupes sur toute la surface de la salle' },
  { id: 'compact', label: 'Serré', hint: 'Espacement minimal entre groupes' },
  { id: 'standard', label: 'Standard', hint: 'Espacement de circulation standard' },
  { id: 'wide', label: 'Aéré', hint: 'Espacement généreux entre groupes' }
];
export const SPACING_IDS = SPACING.map((s) => s.id);
/** Écart entre groupes (m) ; « auto » part de l'écart standard puis l'étire pour remplir la salle. */
export const GROUP_GAP: Record<SpacingId, number> = { auto: DIM.groupGap, compact: 0.7, standard: 1.2, wide: 2.2 };
/** Facteur d'espacement des sièges en rangées pour les modes non automatiques. */
export const ROW_PITCH: Record<SpacingId, number> = { auto: 1, compact: 0.92, standard: 1, wide: 1.22 };

// Modèles de lieux. Capacités publiques ; la répartition par zone est une proposition modifiable.
export const VENUES: VenueDef[] = [
  { id: 'free', label: 'Configuration libre', cap: null },
  { id: 'gtn', label: 'Grand Théâtre National de Dakar — salle', cap: 1800,
    set: { layout: 'italian', guests: 1800, zones: { vip: 120, loge: 64, presse: 40, pmr: 24 }, params: { italian: { balconies: 2 } } } },
  { id: 'gtn-hall', label: 'Grand Théâtre National — hall banquet', cap: 1000,
    set: { layout: 'round', guests: 1000, zones: { vip: 80, loge: 0, presse: 30, pmr: 20 }, params: { round: { per: 10 } } } },
  { id: 'gtn-conf', label: 'Grand Théâtre National — salle de conférence', cap: 250,
    set: { layout: 'amphi', guests: 250, zones: { vip: 20, loge: 0, presse: 12, pmr: 8 } } },
  { id: 'sorano', label: 'Théâtre national Daniel-Sorano', cap: 1000,
    set: { layout: 'italian', guests: 1000, zones: { vip: 60, loge: 32, presse: 24, pmr: 12 }, params: { italian: { balconies: 1 } } } }
];
export const VENUE_BY = Object.fromEntries(VENUES.map((v) => [v.id, v])) as Record<string, VenueDef>;
