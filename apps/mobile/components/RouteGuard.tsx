import { useRouter, useSegments } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useRole, useRouteAccess } from '@/contexts/RoleContext';
import { LoadingState } from '@/components/states/LoadingState';
import { logSecurityEvent } from '@/services/permissions.service';
import { colors,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  /** Sous-route protégée ex. `finance`, `scanner`, `evenements/create` */
  routeKey?: string;
};

export function RouteGuard({ children, routeKey }: Props) {
  useTheme();
  const segments = useSegments();
  const router = useRouter();
  const { routeKey: resolved, redirectTo, loading } = useRouteAccess(segments);
  const { canAccess } = useRole();
  const { isOrganizer } = useInvoraExperience();
  const key = routeKey ?? resolved;
  const organizerJourney =
    isOrganizer &&
    (key.startsWith('evenements') || key.startsWith('invitations') || key.startsWith('statistiques'));
  const allowed = canAccess(key) || organizerJourney;

  useEffect(() => {
    if (loading) return;
    if (!allowed) {
      void logSecurityEvent('route_denied', { route: key });
      router.replace(redirectTo as never);
    }
  }, [allowed, loading, redirectTo, router, key]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <LoadingState message="Vérification accès…" />
      </View>
    );
  }

  if (!allowed) {
    return (
      <View style={styles.loader}>
        <LoadingState message="Ouverture…" />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = createThemedStyles(() => ({
  loader: { flex: 1, backgroundColor: colors.background },
}));
