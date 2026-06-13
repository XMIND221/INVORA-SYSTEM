import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { useRole } from '@/contexts/RoleContext';
import { useInvoraSpaces } from '@/hooks/useInvoraSpaces';
import { markCreateFlowStarted } from '@/lib/create-timing';
import { hapticLight } from '@/lib/haptics';
import { ACCESS_DENIED_MESSAGE } from '@/lib/user-error';

const CREATE_ROUTE = '/(tabs)/evenements/create/universe' as const;

/**
 * Parcours « Créer une expérience » — activation organisateur incluse.
 * Prépare l'espace backend puis navigue ; feedback utilisateur en cas d'échec.
 */
export function useCreateExperience() {
  const router = useRouter();
  const { prepareSpace } = useRole();
  const { resetDraft, setExpressMode } = useExperienceCreate();
  const { hasOrganizerSpace } = useInvoraSpaces();
  const [creating, setCreating] = useState(false);

  const goToCreate = useCallback(async () => {
    if (creating) return;
    hapticLight();
    setCreating(true);
    try {
      if (hasOrganizerSpace) {
        await prepareSpace('organisateur');
      }
      resetDraft();
      setExpressMode(true);
      await markCreateFlowStarted();
      router.push(CREATE_ROUTE);
    } catch {
      Alert.alert('Espace indisponible', ACCESS_DENIED_MESSAGE);
    } finally {
      setCreating(false);
    }
  }, [creating, hasOrganizerSpace, prepareSpace, resetDraft, router, setExpressMode]);

  return { goToCreate, creating };
}
