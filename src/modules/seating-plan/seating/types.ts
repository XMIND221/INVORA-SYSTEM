// @ts-nocheck
/* INVORA · Plan de salle — types partagés du moteur.
 * Unités : mètres dans les scènes, pixels dans les plans calculés.
 */

export type LayoutId =
  | 'round' | 'rect' | 'square' | 'u' | 'rows' | 'none'
  | 'cabaret' | 'imperial' | 'classe' | 'cocktail' | 'amphi' | 'italian';
export type LayoutKind = 'grid' | 'rows' | 'arc';
export type ZoneId = 'vip' | 'loge' | 'presse' | 'pmr' | 'std';
export type SetZoneId = Exclude<ZoneId, 'std'>;
/** « Par invités » : le nombre de tables découle des invités. « Par tables » : tables × places imposées. */
export type Mode = 'guests' | 'tables';
export type SpacingId = 'auto' | 'compact' | 'standard' | 'wide';
export type SeatState = 'assigned' | 'free' | 'off';
export type SeatKind = 'chair' | 'stand';
export type Side = 'ring' | 'top' | 'right' | 'bottom' | 'left' | 'row' | 'arc' | 'loge';

export interface ParamDef { label: string; min: number; max: number; def: number }

export interface LayoutDef {
  id: LayoutId;
  label: string;
  short: string;
  kind: LayoutKind;
  /** Disposition du brief initial (les six boutons principaux). */
  core: boolean;
  front: string | null;
  noun?: [string, string];
  /** Places par groupe (table, rangée…). */
  per: ParamDef | null;
  /** Nombre de groupes en mode « Par tables » ; null = disposition pilotée par les invités uniquement. */
  count: ParamDef | null;
  balconies?: ParamDef;
}

export interface LayoutParams { per: number; count: number; balconies: number }

export interface PlannerConfig {
  venue: string;
  layout: LayoutId;
  mode: Mode;
  spacing: SpacingId;
  guests: number;
  zones: Record<SetZoneId, number>;
  params: Record<LayoutId, LayoutParams>;
}

export interface ZoneDef { id: ZoneId; label: string; hint?: string; layouts?: LayoutId[]; computed?: boolean }

export interface VenueDef {
  id: string;
  label: string;
  cap: number | null;
  set?: { layout: LayoutId; guests: number; zones: Record<SetZoneId, number>; params?: Partial<Record<LayoutId, Partial<LayoutParams>>> };
}

export interface Viewport { w: number; h: number }
export type Blocked = Readonly<Record<string, boolean>>;

/* ── Géométrie (mètres) ── */

export type Hit =
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number };

export type TableShape =
  | { kind: 'rr'; x: number; y: number; w: number; h: number; r: number }
  | { kind: 'u'; W: number; H: number; d: number };

export interface GroupSeat { x: number; y: number; rot: number; side: Side; kind?: SeatKind; w?: number; d?: number }

export interface Group {
  w: number; h: number;
  shape: TableShape | null;
  hits: Hit[];
  seats: GroupSeat[];
  label: { x: number; y: number };
  tableSize: number;
}

export interface SceneSeat {
  x: number; y: number; rot: number; side: Side; kind: SeatKind; w: number; d: number;
  zone: ZoneId; group: string | null; id: string; name: string; short: number;
  state?: SeatState;
}
export interface SceneTable {
  id: string; index: number; shape: TableShape; cx: number; cy: number; hits: Hit[];
  label: string; count: number; size: number; labelX: number; labelY: number; zone: ZoneId;
  box: { x: number; y: number; w: number; h: number };
}
export type SceneBand =
  | { kind: 'rect'; zone: ZoneId; x: number; y: number; w: number; h: number; labelX: number; labelY: number }
  | { kind: 'arc'; zone: ZoneId; r1: number; r2: number; rLast: number; theta: number; level: string | null; labelX: number; labelY: number };
export interface SceneEnclosure { id: string; cx: number; cy: number; rot: number; w: number; h: number; label: string; zone: ZoneId }
export interface SceneLabel { kind: 'level'; text: string; x: number; y: number }
export interface RowLabel { x: number; y: number; text: string }

export interface SceneMeta {
  tables: number; per: number; cols: number; rows: number;
  loges: number; parterreRows: number; balconyRows: number; levels: number;
}
export interface Scene {
  seats: SceneSeat[]; tables: SceneTable[]; bands: SceneBand[]; enclosures: SceneEnclosure[];
  labels: SceneLabel[]; rowLabels: RowLabel[]; meta: SceneMeta;
}

/** Demande d'une zone : n invités à placer, t groupes, need sièges à construire. */
export interface ZoneDemand { id: ZoneId; n: number; t: number; need: number }

/* ── Plan calculé (pixels) ── */

export interface PlanSeat {
  id: string; x: number; y: number; rot: number; side: Side; kind: SeatKind; w: number; d: number;
  zone: ZoneId; group: string | null; state: SeatState; name: string; short: number;
}
export interface PlanTable {
  id: string; index: number; cx: number; cy: number; d: string; kind: TableShape['kind'];
  label: string; count: number; size: number; labelX: number; labelY: number; zone: ZoneId;
  box: { x: number; y: number; w: number; h: number }; hits: Hit[];
}
export type PlanBand =
  | { kind: 'rect'; zone: ZoneId; x: number; y: number; w: number; h: number; d: string; labelX: number; labelY: number; text: string; anchor: 'start' }
  | { kind: 'arc'; zone: ZoneId; cx: number; cy: number; r1: number; r2: number; theta: number; d: string; labelX: number; labelY: number; text: string; anchor: 'middle' };
export interface PlanEnclosure { id: string; cx: number; cy: number; rot: number; d: string; label: string; zone: ZoneId; size: number }

export interface Plan {
  config: PlannerConfig;
  layout: LayoutDef;
  mode: Mode;
  alloc: Record<ZoneId, number>;
  counts: Partial<Record<ZoneId, number>>;
  canvas: Viewport;
  area: { x: number; y: number; w: number; h: number };
  scale: number;
  chair: { w: number; d: number };
  seats: PlanSeat[];
  tables: PlanTable[];
  bands: PlanBand[];
  enclosures: PlanEnclosure[];
  labels: { kind: 'level'; text: string; x: number; y: number }[];
  rowLabels: RowLabel[];
  front: { x: number; y: number; w: number; h: number; label: string } | null;
  extended: boolean;
  /** Zoom qui fait tenir tout le plan dans la salle (1 si c'est déjà le cas). */
  fitZoom: number;
  footprint: { w: number; h: number };
  meta: SceneMeta;
  summary: string;
  capacity: number;
  /** Capacité attendue en mode « Par tables » (tables × places) ; null en mode « Par invités ». */
  expected: number | null;
  assigned: number;
  free: number;
  off: number;
  guests: number;
  /** Invités d'une zone qui n'ont pas de siège (sièges indisponibles en mode « Par tables »). */
  unplaced: number;
  venue: VenueDef;
  overCapacity: boolean;
}

export interface Check { id: string; label: string; pass: boolean; n: number }
export interface Validation { ok: boolean; checks: Check[]; issues: number }
