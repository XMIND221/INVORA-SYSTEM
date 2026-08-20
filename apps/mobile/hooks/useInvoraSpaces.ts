import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { useRole } from '@/contexts/RoleContext';
import { hapticLight } from '@/lib/haptics';
import {
  INVORA_SPACES,
  isSpaceActivated,
  type InvoraSpaceDef,
  type InvoraSpaceId,
} from '@/lib/invora-spaces';
import { ACCESS_DENIED_MESSAGE } from '@/lib/user-error';
import type { AppRole } from '@/lib/role-capabilities';

export type InvoraSpaceState = InvoraSpaceDef & {
  activated: boolean;
};

export function useInvoraSpaces() {
  const router = useRouter();
  const { availableRoles, primaryRole, prepareSpace } = useRole();
  const [spaceBusy, setSpaceBusy] = useState<InvoraSpaceId | null>(null);

  const spaces = useMemo((): InvoraSpaceState[] => {
    return INVORA_SPACES.filter((space) => !space.comingSoon).map((space) => ({
      ...space,
      activated: isSpaceActivated(space.id, availableRoles, primaryRole),
    }));
  }, [availableRoles, primaryRole]);

  const open = useCallback(
    async (spaceId: InvoraSpaceId) => {
      const space = spaces.find((s) => s.id === spaceId);
      if (!space || spaceBusy) return;

      hapticLight();
      setSpaceBusy(spaceId);
      try {
        if (space.activated) {
          await prepareSpace(space.backendRole);
          router.push(space.openRoute as never);
        } else {
          router.push(space.activateRoute as never);
        }
      } catch {
        Alert.alert('Espace indisponible', ACCESS_DENIED_MESSAGE);
      } finally {
        setSpaceBusy(null);
      }
    },
    [prepareSpace, router, spaceBusy, spaces],
  );

  const hasSpace = useCallback(
    (role: AppRole) => availableRoles.includes(role) || primaryRole === role,
    [availableRoles, primaryRole],
  );

  return {
    spaces,
    openSpace: open,
    spaceBusy,
    hasOrganizerSpace: hasSpace('organisateur'),
    hasPartnerSpace: hasSpace('partenaire'),
  };
}
