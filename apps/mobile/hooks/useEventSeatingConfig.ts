import { useCallback, useEffect, useRef, useState } from 'react';
import {
  chooseSeatingOption,
  defaultSeatingOption,
  type SeatingPlanOption,
} from '@/lib/seating-plan-option';
import type { PlannerConfig } from '@/modules/seating-plan';
import {
  fetchEventSeatingConfig,
  saveEventSeatingConfig,
  saveSeatingPlanOption,
  type GuestSeatRow,
} from '@/services/seating-plan.service';

const DEBOUNCE_MS = 500;

export function useEventSeatingConfig(eventId: string) {
  const [saved, setSaved] = useState<PlannerConfig | null>(null);
  const [reservedAccess, setReservedAccess] = useState<Record<string, number>>({});
  const [option, setOption] = useState<SeatingPlanOption>(defaultSeatingOption());
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchEventSeatingConfig(eventId)
      .then((row) => {
        if (cancelled) return;
        setSaved(row?.config ?? null);
        setReservedAccess(row?.reservedAccess ?? {});
        setOption(row?.option ?? defaultSeatingOption());
      })
      .catch(() => {
        if (cancelled) return;
        setSaved(null);
        setReservedAccess({});
        setOption(defaultSeatingOption());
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
    (config: PlannerConfig, reserved: Record<string, number>, guestSeats: GuestSeatRow[] = []) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void saveEventSeatingConfig(eventId, config, reserved, {
          markConfigured: true,
          guestSeats,
        }).then(() => {
          setOption((prev) => (prev.choice === 'selected' ? { ...prev, configured: true } : prev));
        });
      }, DEBOUNCE_MS);
    },
    [eventId],
  );

  const choose = useCallback(
    async (choice: 'selected' | 'declined') => {
      const next = chooseSeatingOption(option, choice);
      setOption(next);
      await saveSeatingPlanOption(eventId, next);
    },
    [eventId, option],
  );

  const refresh = useCallback(async () => {
    const row = await fetchEventSeatingConfig(eventId);
    setSaved(row?.config ?? null);
    setReservedAccess(row?.reservedAccess ?? {});
    setOption(row?.option ?? defaultSeatingOption());
  }, [eventId]);

  return { saved, reservedAccess, option, loading, save, choose, refresh };
}
