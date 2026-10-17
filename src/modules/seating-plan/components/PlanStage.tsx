// @ts-nocheck
/* Surface de la salle : mesure l'espace disponible, affiche le plan, défile si le plan est agrandi. */
import { useEffect, useRef, type ReactNode } from 'react';
import type { Viewport } from '../seating';

interface PlanStageProps {
  onResize: (vp: Viewport) => void;
  extended: boolean;
  children: ReactNode;
}

export function PlanStage({ onResize, extended, children }: PlanStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onResize);
  cb.current = onResize;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = (w: number, h: number) => cb.current({ w: Math.round(w), h: Math.round(h) });
    if (typeof ResizeObserver === 'undefined') {
      const on = () => { const r = el.getBoundingClientRect(); measure(r.width, r.height); };
      on();
      window.addEventListener('resize', on);
      return () => window.removeEventListener('resize', on);
    }
    const ro = new ResizeObserver((entries) => { const r = entries[0].contentRect; measure(r.width, r.height); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative min-h-0 flex-auto overflow-hidden rounded-[14px] bg-[var(--inv-room)] shadow-[inset_0_0_0_1px_var(--inv-wall)]">
      <div className={'absolute inset-0 ' + (extended ? 'overflow-auto' : 'overflow-hidden')} data-testid="plan-scroll">{children}</div>
    </div>
  );
}
