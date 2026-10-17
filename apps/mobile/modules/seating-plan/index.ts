/* INVORA · Plan de salle — API moteur + état (sans composants DOM). */
export * from './seating';
export {
  usePlannerState,
  plannerReducer,
  initialState,
  ZOOM,
  type PlannerState,
  type PlannerAction,
} from './state/plannerState';
