/**
 * Modèle UI filtres avancés Explorer + conversion vers ExplorerSearchFilters.
 */

import {
  EXPLORER_DATE_PRESET_LABEL,
  resolveExplorerDateBounds,
  type ExplorerDatePreset,
} from './explorer-date-presets';
import type { ExplorerSearchFilters, ExplorerSortMode } from './explorer-filters';
import { formatFcfa } from './format-fcfa';
import { visitorTotalFcfa } from './vendre-pricing';
import type { EstablishmentType } from '../types/professional-application';
import { ESTABLISHMENT_TYPE_LABEL } from '../types/professional-application';

export const EXPLORER_RADIUS_KM_OPTIONS = [1, 5, 10, 25] as const;
export type ExplorerRadiusKm = (typeof EXPLORER_RADIUS_KM_OPTIONS)[number];

export type ExplorerPricePreset = 'none' | 'free' | 'max' | 'range';
export type ExplorerLocationPreset = 'none' | 'nearby';

/** Tri UI — `relevance` = RPC recent + tri client titre. */
export type ExplorerUiSort =
  | 'relevance'
  | 'recent'
  | 'nearest'
  | 'price_asc'
  | 'price_desc'
  | 'date_asc';

export const EXPLORER_UI_SORT_OPTIONS: { id: ExplorerUiSort; label: string }[] = [
  { id: 'relevance', label: 'Pertinence' },
  { id: 'recent', label: 'Plus récent' },
  { id: 'nearest', label: 'Plus proche' },
  { id: 'price_asc', label: 'Prix croissant' },
  { id: 'price_desc', label: 'Prix décroissant' },
  { id: 'date_asc', label: 'Date la plus proche' },
];

export type ExplorerAdvancedUiFilters = {
  establishmentType: EstablishmentType | 'all';
  city: string;
  datePreset: ExplorerDatePreset;
  customStartYmd: string | null;
  customEndYmd: string | null;
  pricePreset: ExplorerPricePreset;
  minPriceFcfa: number | null;
  maxPriceFcfa: number | null;
  availableOnly: boolean;
  locationPreset: ExplorerLocationPreset;
  radiusKm: ExplorerRadiusKm;
  sort: ExplorerUiSort;
};

export function createDefaultAdvancedUiFilters(): ExplorerAdvancedUiFilters {
  return {
    establishmentType: 'all',
    city: '',
    datePreset: 'none',
    customStartYmd: null,
    customEndYmd: null,
    pricePreset: 'none',
    minPriceFcfa: null,
    maxPriceFcfa: null,
    availableOnly: false,
    locationPreset: 'none',
    radiusKm: 5,
    sort: 'relevance',
  };
}

export function cloneAdvancedUiFilters(
  f: ExplorerAdvancedUiFilters,
): ExplorerAdvancedUiFilters {
  return { ...f };
}

/** price_cents DB = FCFA (convention INVORA). */
export function fcfaToPriceCents(fcfa: number): number {
  return Math.max(0, Math.trunc(fcfa));
}

export function priceCentsToFcfa(cents: number): number {
  return Math.trunc(cents);
}

export function formatExplorerMinPrice(minPriceCents: number | null | undefined): string | null {
  if (minPriceCents == null || !Number.isFinite(minPriceCents)) return null;
  if (minPriceCents <= 0) return 'Gratuit';
  return `À partir de ${formatFcfa(visitorTotalFcfa(priceCentsToFcfa(minPriceCents)))}`;
}

export function uiSortToRpcSort(sort: ExplorerUiSort): ExplorerSortMode {
  if (sort === 'relevance') return 'recent';
  return sort;
}

export function resolvePriceBounds(ui: ExplorerAdvancedUiFilters): {
  minPriceCents: number | null;
  maxPriceCents: number | null;
} {
  if (ui.pricePreset === 'none') return { minPriceCents: null, maxPriceCents: null };
  if (ui.pricePreset === 'free') return { minPriceCents: 0, maxPriceCents: 0 };
  if (ui.pricePreset === 'max') {
    if (ui.maxPriceFcfa == null || ui.maxPriceFcfa < 0) {
      return { minPriceCents: null, maxPriceCents: null };
    }
    return { minPriceCents: null, maxPriceCents: fcfaToPriceCents(ui.maxPriceFcfa) };
  }
  // range
  let min = ui.minPriceFcfa != null ? fcfaToPriceCents(ui.minPriceFcfa) : null;
  let max = ui.maxPriceFcfa != null ? fcfaToPriceCents(ui.maxPriceFcfa) : null;
  if (min != null && max != null && min > max) {
    const t = min;
    min = max;
    max = t;
  }
  return { minPriceCents: min, maxPriceCents: max };
}

/**
 * Convertit l’état UI appliqué → filtres hook/RPC.
 * GPS uniquement si nearby ou nearest + coords valides (jamais inventé).
 */
export function advancedUiToSearchFilters(
  ui: ExplorerAdvancedUiFilters,
  search: string,
  coords: { lat: number; lng: number } | null | undefined,
): ExplorerSearchFilters {
  const dates = resolveExplorerDateBounds(ui.datePreset, {
    customStartYmd: ui.customStartYmd,
    customEndYmd: ui.customEndYmd,
  });
  const prices = resolvePriceBounds(ui);
  const needsGps = ui.locationPreset === 'nearby' || ui.sort === 'nearest';
  const hasGps =
    !!coords &&
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180;

  return {
    search,
    establishmentType: ui.establishmentType === 'all' ? null : ui.establishmentType,
    city: ui.city.trim() || null,
    startAt: dates.startAt,
    endAt: dates.endAt,
    minPriceCents: prices.minPriceCents,
    maxPriceCents: prices.maxPriceCents,
    availableOnly: ui.availableOnly,
    latitude: needsGps && hasGps ? coords!.lat : null,
    longitude: needsGps && hasGps ? coords!.lng : null,
    radiusKm:
      ui.locationPreset === 'nearby' && hasGps ? ui.radiusKm : null,
    sort: uiSortToRpcSort(ui.sort),
    limit: 30,
    offset: 0,
  };
}

export type ExplorerActiveChip = {
  id: string;
  label: string;
};

export function buildExplorerActiveChips(
  ui: ExplorerAdvancedUiFilters,
): ExplorerActiveChip[] {
  const chips: ExplorerActiveChip[] = [];

  if (ui.establishmentType !== 'all') {
    chips.push({
      id: 'category',
      label: ESTABLISHMENT_TYPE_LABEL[ui.establishmentType] ?? ui.establishmentType,
    });
  }
  if (ui.city.trim()) {
    chips.push({ id: 'city', label: ui.city.trim() });
  }
  if (ui.datePreset !== 'none') {
    chips.push({
      id: 'date',
      label: EXPLORER_DATE_PRESET_LABEL[ui.datePreset] ?? 'Date',
    });
  }
  if (ui.pricePreset === 'free') {
    chips.push({ id: 'price', label: 'Gratuit' });
  } else if (ui.pricePreset === 'max' && ui.maxPriceFcfa != null) {
    chips.push({ id: 'price', label: `≤ ${formatFcfa(ui.maxPriceFcfa)}` });
  } else if (ui.pricePreset === 'range') {
    const a = ui.minPriceFcfa != null ? formatFcfa(ui.minPriceFcfa) : '…';
    const b = ui.maxPriceFcfa != null ? formatFcfa(ui.maxPriceFcfa) : '…';
    chips.push({ id: 'price', label: `${a} – ${b}` });
  }
  if (ui.availableOnly) {
    chips.push({ id: 'available', label: 'Disponible' });
  }
  if (ui.locationPreset === 'nearby') {
    chips.push({ id: 'nearby', label: `≤ ${ui.radiusKm} km` });
  }
  if (ui.sort !== 'relevance') {
    const s = EXPLORER_UI_SORT_OPTIONS.find((o) => o.id === ui.sort);
    if (s) chips.push({ id: 'sort', label: s.label });
  }
  return chips;
}

export function removeExplorerChip(
  ui: ExplorerAdvancedUiFilters,
  chipId: string,
): ExplorerAdvancedUiFilters {
  const next = cloneAdvancedUiFilters(ui);
  switch (chipId) {
    case 'category':
      next.establishmentType = 'all';
      break;
    case 'city':
      next.city = '';
      break;
    case 'date':
      next.datePreset = 'none';
      next.customStartYmd = null;
      next.customEndYmd = null;
      break;
    case 'price':
      next.pricePreset = 'none';
      next.minPriceFcfa = null;
      next.maxPriceFcfa = null;
      break;
    case 'available':
      next.availableOnly = false;
      break;
    case 'nearby':
      next.locationPreset = 'none';
      break;
    case 'sort':
      next.sort = 'relevance';
      break;
    default:
      break;
  }
  return next;
}

export function isAdvancedUiConstrained(
  ui: ExplorerAdvancedUiFilters,
  search: string,
): boolean {
  if (search.trim()) return true;
  if (ui.establishmentType !== 'all') return true;
  if (ui.city.trim()) return true;
  if (ui.datePreset !== 'none') return true;
  if (ui.pricePreset !== 'none') return true;
  if (ui.availableOnly) return true;
  if (ui.locationPreset === 'nearby') return true;
  if (ui.sort !== 'relevance') return true;
  return false;
}

/** Tri client pertinence (titre puis ordre serveur). */
export function sortVenuesByRelevance<T extends { title: string }>(
  venues: T[],
  search: string,
): T[] {
  const q = search.trim().toLowerCase();
  if (!q) return venues;
  return [...venues].sort((a, b) => {
    const aHit = a.title.toLowerCase().includes(q) ? 0 : 1;
    const bHit = b.title.toLowerCase().includes(q) ? 0 : 1;
    return aHit - bHit;
  });
}

/** Quick-filter toggles — même modèle que la Sheet. */
export function toggleQuickToday(ui: ExplorerAdvancedUiFilters): ExplorerAdvancedUiFilters {
  const next = cloneAdvancedUiFilters(ui);
  next.datePreset = ui.datePreset === 'today' ? 'none' : 'today';
  next.customStartYmd = null;
  next.customEndYmd = null;
  return next;
}

export function toggleQuickWeekend(ui: ExplorerAdvancedUiFilters): ExplorerAdvancedUiFilters {
  const next = cloneAdvancedUiFilters(ui);
  next.datePreset = ui.datePreset === 'weekend' ? 'none' : 'weekend';
  next.customStartYmd = null;
  next.customEndYmd = null;
  return next;
}

export function toggleQuickFree(ui: ExplorerAdvancedUiFilters): ExplorerAdvancedUiFilters {
  const next = cloneAdvancedUiFilters(ui);
  if (ui.pricePreset === 'free') {
    next.pricePreset = 'none';
    next.minPriceFcfa = null;
    next.maxPriceFcfa = null;
  } else {
    next.pricePreset = 'free';
    next.minPriceFcfa = 0;
    next.maxPriceFcfa = 0;
  }
  return next;
}

export function toggleQuickAvailable(ui: ExplorerAdvancedUiFilters): ExplorerAdvancedUiFilters {
  return { ...ui, availableOnly: !ui.availableOnly };
}

export function toggleQuickNearby(ui: ExplorerAdvancedUiFilters): ExplorerAdvancedUiFilters {
  const next = cloneAdvancedUiFilters(ui);
  next.locationPreset = ui.locationPreset === 'nearby' ? 'none' : 'nearby';
  return next;
}
