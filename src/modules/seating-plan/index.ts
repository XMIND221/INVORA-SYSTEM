// @ts-nocheck
/* Point d'entrée pour l'intégration dans INVORA. */
export { SeatingPlanner, type SeatingPlannerProps } from './components/SeatingPlanner';
export { PlanView, type PlanViewProps } from './components/PlanView';
export { usePlannerState, plannerReducer, initialState, type PlannerState, type PlannerAction } from './state/plannerState';
export * from './seating';
