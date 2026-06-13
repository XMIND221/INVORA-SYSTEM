import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchCreativeStudio,
  logCreativeDownload,
  regenerateCreativeKit,
  selectCreativeVariant,
} from '@/services/creative.service';

export function useCreativeStudio(eventId?: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['creative-studio', eventId],
    queryFn: () => fetchCreativeStudio(eventId!),
    enabled: !!eventId,
    staleTime: 30_000,
  });

  const selectVariant = useMutation({
    mutationFn: (variantId: string) => selectCreativeVariant(eventId!, variantId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['creative-studio', eventId] });
    },
  });

  const download = useMutation({
    mutationFn: ({ assetId, format }: { assetId: string; format: string }) =>
      logCreativeDownload(assetId, format),
  });

  const regenerate = useMutation({
    mutationFn: (variantId: string) => regenerateCreativeKit(eventId!, variantId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['creative-studio', eventId] });
    },
  });

  return { ...query, selectVariant, download, regenerate };
}
