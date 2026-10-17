// @ts-nocheck
/* INVORA · Plan de salle — source unique d'état de l'interface (configuration, sièges indisponibles, zoom). */
import { useReducer } from 'react';
import { applyVenue, defaultConfig, normalizeConfig } from '../seating';
import type { LayoutId, LayoutParams, Mode, PlannerConfig, SetZoneId, SpacingId } from '../seating';

export interface PlannerState {
  config: PlannerConfig;
  /** Sièges marqués indisponibles, par identifiant stable. */
  blocked: Record<string, boolean>;
  /** 1 = taille lisible ; < 1 = vue d'ensemble. */
  zoom: number;
}

export type PlannerAction =
  | { type: 'layout'; layout: LayoutId }
  | { type: 'mode'; mode: Mode }
  | { type: 'spacing'; spacing: SpacingId }
  | { type: 'param'; key: keyof LayoutParams; value: number }
  | { type: 'guests'; value: number }
  | { type: 'zone'; zone: SetZoneId; value: number }
  | { type: 'venue'; venue: string }
  | { type: 'toggleSeat'; id: string }
  | { type: 'zoom'; zoom: number }
  | { type: 'reset' };

export const ZOOM = { min: 0.1, max: 2.5 } as const;

export function initialState(config?: Partial<PlannerConfig>): PlannerState {
  return { config: normalizeConfig(config ?? defaultConfig()), blocked: {}, zoom: 1 };
}

function withConfig(s: PlannerState, edit: (c: PlannerConfig) => void): PlannerState {
  const c: PlannerConfig = JSON.parse(JSON.stringify(s.config));
  edit(c);
  return { ...s, config: normalizeConfig(c), zoom: 1 };
}

export function plannerReducer(s: PlannerState, a: PlannerAction): PlannerState {
  switch (a.type) {
    case 'layout': return withConfig(s, (c) => { c.layout = a.layout; });
    case 'mode': return withConfig(s, (c) => { c.mode = a.mode; });
    case 'spacing': return withConfig(s, (c) => { c.spacing = a.spacing; });
    case 'param': return withConfig(s, (c) => { c.params[c.layout][a.key] = a.value; });
    case 'guests': return withConfig(s, (c) => { c.guests = a.value; });
    case 'zone': return withConfig(s, (c) => { c.zones[a.zone] = a.value; });
    case 'venue': return { ...s, config: applyVenue(s.config, a.venue), blocked: {}, zoom: 1 };
    case 'toggleSeat': {
      const blocked = { ...s.blocked };
      if (blocked[a.id]) delete blocked[a.id]; else blocked[a.id] = true;
      return { ...s, blocked };
    }
    case 'zoom': return { ...s, zoom: Math.min(ZOOM.max, Math.max(ZOOM.min, a.zoom)) };
    case 'reset': return initialState();
  }
}

export function usePlannerState(initial?: Partial<PlannerConfig>) {
  return useReducer(plannerReducer, initial, initialState);
}
