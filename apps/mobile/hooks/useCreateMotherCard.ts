import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { createMotherCard } from '@/services/mother-card.service';
import type { ExperienceCreateDraft } from '@/types/experience-create';

/** Création Mother Card + provisioning automatique du hub événementiel */
export function useCreateMotherCard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (draft: ExperienceCreateDraft) => createMotherCard(draft, user!.id),
    onSuccess: (result) => {
      void queryClient.refetchQueries({ queryKey: ['organizer-events'] });
      void queryClient.invalidateQueries({ queryKey: ['wallet-accesses'] });
      void queryClient.invalidateQueries({
        queryKey: ['organizer-event', user?.id, result.eventId],
      });
    },
  });
}
