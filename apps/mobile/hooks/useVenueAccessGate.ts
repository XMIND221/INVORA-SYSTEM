import { useCallback, useState } from 'react';
import { useFocusEffect, useSegments } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { professionalApplicationService } from '@/services/professional-application.service';
import type { ProfessionalApplication } from '@/types/professional-application';

const PRO_ROOT = '/(tabs)/compte/professionnel';
const CREATE_HREF = `${PRO_ROOT}/etablissement/creer`;
const DASH_HREF = `${PRO_ROOT}/etablissement`;

export type VenueAccessGateState =
  | { status: 'loading' }
  | { status: 'ready'; application: ProfessionalApplication }
  | { status: 'redirect'; href: string };

/**
 * Garde client — /compte/professionnel/etablissement/*
 * - dossier non approuvé → porte d’entrée pro
 * - approuvé sans lieu → forcer /etablissement/creer (sauf si déjà dessus)
 * - approuvé avec lieu sur /etablissement/creer → dashboard
 * - /etablissement/offres/creer n’est PAS la création du lieu (ne pas rediriger)
 */
export function useVenueAccessGate(): VenueAccessGateState {
  const { user } = useAuth();
  const segments = useSegments();
  const [state, setState] = useState<VenueAccessGateState>({ status: 'loading' });

  const leaf = segments[segments.length - 1] ?? '';
  const parent = segments[segments.length - 2] ?? '';
  /** Uniquement la route de création du lieu, pas offres/creer ni autre /creer. */
  const isVenueCreer = leaf === 'creer' && parent === 'etablissement';

  const resolve = useCallback(async () => {
    if (!user?.id) {
      setState({ status: 'redirect', href: '/' });
      return;
    }
    try {
      const application = await professionalApplicationService.myApplication();
      if (!application || application.status !== 'approved') {
        setState({ status: 'redirect', href: PRO_ROOT });
        return;
      }
      if (!application.venueEventId) {
        if (!isVenueCreer) {
          setState({ status: 'redirect', href: CREATE_HREF });
          return;
        }
        setState({ status: 'ready', application });
        return;
      }
      if (isVenueCreer) {
        setState({ status: 'redirect', href: DASH_HREF });
        return;
      }
      setState({ status: 'ready', application });
    } catch {
      setState({ status: 'redirect', href: PRO_ROOT });
    }
  }, [user?.id, isVenueCreer]);

  useFocusEffect(
    useCallback(() => {
      void resolve();
    }, [resolve]),
  );

  return state;
}
