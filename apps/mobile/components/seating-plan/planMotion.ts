import { useEffect, useRef, useState } from 'react';
import { Easing } from 'react-native';

/** Pack officiel : cubic-bezier(.22,.8,.24,1) — départ vif, pose amortie. */
export const PLAN_EASE = Easing.bezier(0.22, 0.8, 0.24, 1);
export const PLAN_MOVE_MS = 520;
export const PLAN_APPEAR_MS = 380;
export const PLAN_TABLE_MS = 440;

export function shortestRot(prev: number, next: number): number {
  return next + 360 * Math.round((prev - next) / 360);
}

/** Compteur qui glisse jusqu’au nouveau chiffre (capacité, invités). */
export function useCountMotion(value: number, reduce: boolean): number {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    if (reduce || Math.abs(value - from) > 40) {
      fromRef.current = value;
      setShown(value);
      return;
    }
    if (from === value) return;
    const start = Date.now();
    let frame = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / PLAN_MOVE_MS);
      const next = Math.round(from + (value - from) * PLAN_EASE(t));
      setShown(next);
      fromRef.current = next;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduce, value]);

  return shown;
}
