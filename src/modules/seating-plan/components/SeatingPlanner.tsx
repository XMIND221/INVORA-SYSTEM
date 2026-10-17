// @ts-nocheck
/* INVORA · Plan de salle — composant principal, à monter tel quel dans INVORA.
 * Une seule page : en-tête, barre de configuration, plan. Aucune modale, aucun panneau latéral. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { computePlan, planStats, validatePlan, type PlannerConfig, type PlanSeat, type Viewport } from '../seating';
import { usePlannerState } from '../state/plannerState';
import { ConfigBar } from './ConfigBar';
import { PlanStage } from './PlanStage';
import { PlanView } from './PlanView';
import { PlannerHeader } from './PlannerHeader';
import { StatusBar } from './StatusBar';

export interface SeatingPlannerProps {
  initialConfig?: Partial<PlannerConfig>;
  /** Notifié à chaque changement de configuration (pour persister côté INVORA). */
  onConfigChange?: (config: PlannerConfig) => void;
  showNumbers?: boolean;
  showGrid?: boolean;
  className?: string;
}

function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setReduce(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduce;
}

export function SeatingPlanner({ initialConfig, onConfigChange, showNumbers = true, showGrid = true, className = '' }: SeatingPlannerProps) {
  const [state, dispatch] = usePlannerState(initialConfig);
  const [vp, setVp] = useState<Viewport | null>(null);
  const [resizing, setResizing] = useState(false);
  const [hover, setHover] = useState<PlanSeat | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => { onConfigChange?.(state.config); }, [state.config, onConfigChange]);

  // Pendant un redimensionnement, le plan suit sans animation.
  useEffect(() => {
    if (!resizing) return;
    const t = setTimeout(() => setResizing(false), 220);
    return () => clearTimeout(t);
  }, [resizing, vp]);
  const vpRef = useRef<Viewport | null>(null);
  const onResize = useCallback((next: Viewport) => {
    const prev = vpRef.current;
    if (prev && prev.w === next.w && prev.h === next.h) return;
    vpRef.current = next;
    if (prev) setResizing(true);
    setVp(next);
  }, []);

  const plan = useMemo(() => (vp ? computePlan(state.config, vp, state.blocked, state.zoom) : null), [state.config, state.blocked, state.zoom, vp]);
  const stats = useMemo(() => (plan ? planStats(plan) : null), [plan]);
  const check = useMemo(() => (plan ? validatePlan(plan) : null), [plan]);
  const onToggle = useCallback((seat: PlanSeat) => dispatch({ type: 'toggleSeat', id: seat.id }), [dispatch]);

  return (
    <div className={'inv-planner box-border flex h-full min-h-[560px] flex-col gap-2.5 overflow-auto bg-inv-bg px-4 pt-3.5 pb-2.5 text-inv-text ' + className}>
      <PlannerHeader plan={plan} stats={stats} />
      <ConfigBar config={state.config} stats={stats} dispatch={dispatch} />
      <main className="flex min-h-[300px] flex-auto flex-col gap-2">
        <PlanStage onResize={onResize} extended={!!plan?.extended}>
          {plan && (
            <PlanView plan={plan} noTransition={reduce || resizing} noAppear={reduce} showNumbers={showNumbers} showGrid={showGrid}
              onToggle={onToggle} onHover={setHover} />
          )}
        </PlanStage>
        {plan && stats && check && <StatusBar plan={plan} stats={stats} check={check} hover={hover} zoom={state.zoom} onZoom={(zoom) => dispatch({ type: 'zoom', zoom })} />}
      </main>
    </div>
  );
}
