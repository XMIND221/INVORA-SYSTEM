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

/** Parcours création — atelier en 6 étapes. */
export function useCreateExperience() {
  const router = useRouter();
  const { session } = useAuth();
  const { setExperience } = useInvoraExperience();
  const { resetDraft, setExpressMode, updateDraft } = useExperienceCreate();
  const [creating, setCreating] = useState(false);

  const start = useCallback(
    async (href: typeof INVORA_V1_CREATE_ROUTE) => {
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
        router.push(href as never);
      } catch {
        Alert.alert('Espace indisponible', ACCESS_DENIED_MESSAGE);
      } finally {
        setCreating(false);
      }
    },
    [creating, resetDraft, router, session, setExperience, setExpressMode, updateDraft],
  );

  const goToCreate = useCallback(() => start(INVORA_V1_CREATE_ROUTE), [start]);
  const goToAtelier = useCallback(() => start(INVORA_V1_CREATE_ROUTE), [start]);

  return { goToCreate, goToAtelier, creating };
}
