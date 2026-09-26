import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import {
  FALLBACK_NAV,
  canAccessRoute,
  getDefaultHomeRoute,
  mergeNavigationForRoles,
  mergePermissionKeysForRoles,
  resolveRouteKey,
} from '@/lib/navigation-engine';
import { resolveEffectivePermissions, hasEffectivePermission } from '@/lib/effective-permissions';
import { type AppRole } from '@/lib/role-capabilities';
import {
  fetchUserPermissions,
  switchActiveRole,
  type NavigationPayload,
  type UserPermissionsPayload,
} from '@/services/permissions.service';
import { ensureOrganizerRoleForMobileSession } from '@/services/organizer-role.service';
import { invalidateVisitorDiscovery } from '@/lib/visitor-discovery-cache';

type RoleContextValue = {
  loading: boolean;
  activeRole: AppRole;
  primaryRole: AppRole;
  availableRoles: AppRole[];
  permissions: string[];
  navigation: NavigationPayload;
  permissionsPayload: UserPermissionsPayload | null;
  can: (permission: string) => boolean;
  canAccess: (routeKey: string) => boolean;
  /** Interne — ne pas exposer dans l'UI publique. */
  switchRole: (role: AppRole) => Promise<void>;
  /** Prépare l'espace côté backend (bascule silencieuse si nécessaire). */
  prepareSpace: (role: AppRole) => Promise<void>;
  defaultHome: string;
  mergedPermissions: string[];
};

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const permissionsQuery = useQuery({
    queryKey: ['user-permissions', user?.id],
    queryFn: () => fetchUserPermissions(user!.id),
    enabled: !!user?.id,
    staleTime: 10 * 60_000,
    gcTime: 30 * 60_000,
  });

  const activeRole: AppRole = permissionsQuery.data?.activeRole ?? 'participant';
  const availableRoles: AppRole[] = permissionsQuery.data?.availableRoles ?? ['participant'];
  const mergedPermissions = useMemo(
    () => mergePermissionKeysForRoles(availableRoles),
    [availableRoles],
  );
  const isAdmin = availableRoles.includes('admin');

  const switchRole = useCallback(
    async (role: AppRole) => {
      const next = await switchActiveRole(role);
      queryClient.setQueryData(['user-permissions', user?.id], next);
      await queryClient.invalidateQueries({ queryKey: ['user-permissions'] });
    },
    [queryClient, user?.id],
  );

  const prepareSpace = useCallback(
    async (role: AppRole) => {
      if (role === 'organisateur' && user?.id) {
        const upgraded = await ensureOrganizerRoleForMobileSession(user.id);
        if (upgraded) {
          await queryClient.invalidateQueries({ queryKey: ['user-permissions', user.id] });
        }
      }
      if (role === 'participant') {
        await invalidateVisitorDiscovery(queryClient);
      }
      if (availableRoles.includes(role) && activeRole !== role && !isAdmin) {
        await switchRole(role);
      }
      // Si organisateur vient d'être créé, recharger puis basculer
      if (role === 'organisateur' && !availableRoles.includes('organisateur') && user?.id) {
        await queryClient.invalidateQueries({ queryKey: ['user-permissions', user.id] });
        const next = await queryClient.fetchQuery({
          queryKey: ['user-permissions', user.id],
          queryFn: () => fetchUserPermissions(user.id),
        });
        if (next.activeRole !== 'organisateur' && next.availableRoles.includes('organisateur')) {
          await switchRole('organisateur');
        }
      }
    },
    [activeRole, availableRoles, isAdmin, queryClient, switchRole, user?.id],
  );

  const permissions = permissionsQuery.data?.permissions ?? [];

  const effectivePermissions = useMemo(
    () => resolveEffectivePermissions(mergedPermissions, permissions, availableRoles),
    [mergedPermissions, permissions, availableRoles],
  );

  const navigation = useMemo(
    () => mergeNavigationForRoles(availableRoles, permissions),
    [availableRoles, permissions],
  );

  const value = useMemo(
    (): RoleContextValue => ({
      loading: permissionsQuery.isLoading,
      activeRole,
      primaryRole: permissionsQuery.data?.primaryRole ?? 'participant',
      availableRoles,
      permissions,
      navigation,
      permissionsPayload: permissionsQuery.data ?? null,
      mergedPermissions: effectivePermissions,
      can: (permission: string) =>
        hasEffectivePermission(permission, effectivePermissions, isAdmin),
      canAccess: (routeKey: string) =>
        canAccessRoute(routeKey, mergedPermissions, isAdmin ? 'admin' : activeRole, {
          backendPermissions: permissions,
          availableRoles,
        }),
      switchRole,
      prepareSpace,
      defaultHome: getDefaultHomeRoute(activeRole, navigation),
    }),
    [
      activeRole,
      availableRoles,
      effectivePermissions,
      isAdmin,
      mergedPermissions,
      navigation,
      prepareSpace,
      permissions,
      permissionsQuery.data,
      permissionsQuery.isLoading,
      switchRole,
    ],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    return {
      loading: false,
      activeRole: 'participant',
      primaryRole: 'participant',
      availableRoles: ['participant'],
      permissions: [],
      navigation: FALLBACK_NAV.participant,
      permissionsPayload: null,
      can: () => false,
      canAccess: () => false,
      switchRole: async () => undefined,
      prepareSpace: async () => undefined,
      defaultHome: FALLBACK_NAV.participant.defaultTab
        ? `/(tabs)/${FALLBACK_NAV.participant.defaultTab}`
        : '/(tabs)/accueil',
      mergedPermissions: [],
    };
  }
  return ctx;
}

export function useRouteAccess(segments: string[]) {
  const { canAccess, defaultHome, loading } = useRole();
  const routeKey = resolveRouteKey(segments);
  const allowed = canAccess(routeKey);
  return { routeKey, allowed, redirectTo: defaultHome, loading };
}
