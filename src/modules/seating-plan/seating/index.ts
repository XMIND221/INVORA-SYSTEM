// @ts-nocheck
/* INVORA · Plan de salle — API publique du moteur (aucune dépendance au DOM ni à React). */
export * from './types';
export {
  DIM, SCALE, GUESTS, ZONES, ZONE_BY, LAYOUTS, LAYOUT_BY, LAYOUT_IDS, VENUES, VENUE_BY, SPACING, SET_ZONES
} from './catalog';
export {
  defaultConfig, normalizeConfig, applyVenue, allocation, zoneActive, zoneMax, effectiveMode, targetGuests
} from './config';
export { buildRound, buildCabaret, buildCocktail, buildRect, buildSquare, buildU, rowName } from './geometry';
export { buildGrid, buildRows, buildArc } from './scene';
export { computePlan, summarize } from './plan';
export { validatePlan, distToHit } from './validate';
export { planStats, type PlanStats } from './capacity';
