import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlannerConfig } from '@/modules/seating-plan';
import { fetchEventSeatingConfig, saveEventSeatingConfig } from '@/services/seating-plan.service';

const DEBOUNCE_MS = 500;

export function useEventSeatingConfig(eventId: string) {
  const [saved, setSaved] = useState<PlannerConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchEventSeatingConfig(eventId)
      .then((config) => {
        if (!cancelled) setSaved(config);
      })
      .catch(() => {
        if (!cancelled) setSaved(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [eventId]);

  const save = useCallback(
    (config: PlannerConfig) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void saveEventSeatingConfig(eventId, config).catch(() => undefined);
      }, DEBOUNCE_MS);
    },
    [eventId],
  );

  return { saved, loading, save };
}
