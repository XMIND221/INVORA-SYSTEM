import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { markCreateFlowStarted } from '@/lib/create-timing';
import { hapticLight } from '@/lib/haptics';
import { defaultCreateUniverse, INVORA_V1_CREATE_ROUTE } from '@/lib/invora-v1';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { ACCESS_DENIED_MESSAGE } from '@/lib/user-error';

const CREATE_ROUTE = INVORA_V1_CREATE_ROUTE as '/(tabs)/evenements/create/category' | '/(tabs)/evenements/create/intent';

/**
 * Parcours « Créer une expérience » — bascule Espace Organisateur incluse.
 */
export function useCreateExperience() {
  const router = useRouter();
  const { session } = useAuth();
  const { setExperience } = useInvoraExperience();
  const { resetDraft, setExpressMode, updateDraft } = useExperienceCreate();
  const [creating, setCreating] = useState(false);

  const goToCreate = useCallback(async () => {
    if (creating) return;
    hapticLight();

    if (!session) {
      await savePostAuthParams({ intent: 'create' });
      router.push('/auth/enter');
      return;
    }

    setCreating(true);
    try {
      await setExperience('organisateur', { navigate: false });
      resetDraft();
      updateDraft({ universe: defaultCreateUniverse() });
      setExpressMode(true);
      await markCreateFlowStarted();
      router.push(CREATE_ROUTE);
    } catch {
      Alert.alert('Espace indisponible', ACCESS_DENIED_MESSAGE);
    } finally {
      setCreating(false);
    }
  }, [creating, resetDraft, router, session, setExperience, setExpressMode, updateDraft]);

  return { goToCreate, creating };
}
