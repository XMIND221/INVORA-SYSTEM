import { useCallback, useEffect, useState } from 'react';
import {
  ensureVisitorLocation,
  getVisitorLocationSnapshot,
  refreshVisitorLocationIfGranted,
  subscribeVisitorLocation,
  type VisitorLocationSnapshot,
} from '@/services/visitor-location.service';

/**
 * Source unique de position visiteur (session).
 * Pas de GPS par composant carte.
 */
export function useVisitorLocation(options?: { autoRequest?: boolean }) {
  const [snap, setSnap] = useState<VisitorLocationSnapshot>(getVisitorLocationSnapshot);

  useEffect(() => subscribeVisitorLocation(setSnap), []);

  useEffect(() => {
    if (!options?.autoRequest) return;
    void refreshVisitorLocationIfGranted().then((s) => {
      if (s.status === 'unknown' || (s.status === 'granted' && !s.coords)) {
        void ensureVisitorLocation();
      }
    });
  }, [options?.autoRequest]);

  const request = useCallback(() => ensureVisitorLocation({ force: true }), []);

  return {
    ...snap,
    request,
    coords: snap.coords,
    isReady: snap.status === 'granted' && !!snap.coords,
  };
}
