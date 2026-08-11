import * as Location from 'expo-location';
import type { GeoPoint } from '@/lib/geo-distance';

export type VisitorLocationStatus =
  | 'unknown'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'error';

export type VisitorLocationSnapshot = {
  status: VisitorLocationStatus;
  coords: GeoPoint | null;
  /** message si status === 'error' */
  message?: string;
  /** true si l’utilisateur a déjà été sollicité cette session */
  askedThisSession: boolean;
  updatedAt: number | null;
};

type Listener = (snap: VisitorLocationSnapshot) => void;

let snapshot: VisitorLocationSnapshot = {
  status: 'unknown',
  coords: null,
  askedThisSession: false,
  updatedAt: null,
};

const listeners = new Set<Listener>();

function emit() {
  for (const l of listeners) l(snapshot);
}

function setSnap(partial: Partial<VisitorLocationSnapshot>) {
  snapshot = { ...snapshot, ...partial };
  emit();
}

export function getVisitorLocationSnapshot(): VisitorLocationSnapshot {
  return snapshot;
}

export function subscribeVisitorLocation(listener: Listener): () => void {
  listeners.add(listener);
  listener(snapshot);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Demande la permission foreground + lit la position.
 * Session-only — jamais envoyé à Supabase.
 */
export async function ensureVisitorLocation(options?: {
  /** Si true, ne relance pas si déjà denied cette session */
  force?: boolean;
}): Promise<VisitorLocationSnapshot> {
  if (!options?.force) {
    if (snapshot.status === 'granted' && snapshot.coords) return snapshot;
    if (snapshot.status === 'denied' && snapshot.askedThisSession) return snapshot;
    if (snapshot.status === 'requesting') return snapshot;
  }

  setSnap({ status: 'requesting', askedThisSession: true });

  try {
    const services = await Location.hasServicesEnabledAsync();
    if (!services) {
      setSnap({
        status: 'unavailable',
        coords: null,
        message: 'Services de localisation indisponibles',
        updatedAt: Date.now(),
      });
      return snapshot;
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setSnap({
        status: 'denied',
        coords: null,
        updatedAt: Date.now(),
      });
      return snapshot;
    }

    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const coords: GeoPoint = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
    };

    setSnap({
      status: 'granted',
      coords,
      message: undefined,
      updatedAt: Date.now(),
    });
    return snapshot;
  } catch (e) {
    setSnap({
      status: 'error',
      coords: null,
      message: e instanceof Error ? e.message : 'Erreur localisation',
      updatedAt: Date.now(),
    });
    return snapshot;
  }
}

/** Relit la position si déjà autorisée (sans re-prompt). */
export async function refreshVisitorLocationIfGranted(): Promise<VisitorLocationSnapshot> {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') {
      if (status === 'denied') {
        setSnap({ status: 'denied', coords: null, askedThisSession: true, updatedAt: Date.now() });
      }
      return snapshot;
    }
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    setSnap({
      status: 'granted',
      coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
      askedThisSession: true,
      updatedAt: Date.now(),
    });
    return snapshot;
  } catch (e) {
    setSnap({
      status: 'error',
      coords: null,
      message: e instanceof Error ? e.message : 'Erreur localisation',
      updatedAt: Date.now(),
    });
    return snapshot;
  }
}
