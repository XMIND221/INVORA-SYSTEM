import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import {
  exportCreativeAsset,
  fetchCreativeStudio,
  logCreativeDownload,
  refreshCreativeVariants,
  regenerateCreativeKit,
  selectCreativeVariant,
} from '@/services/creative.service';
import { STYLE_KIT_COUNT } from '@/lib/style-kits';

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
    mutationFn: async ({ assetId, format }: { assetId: string; format: string }) => {
      await exportCreativeAsset(assetId);
      await logCreativeDownload(assetId, format);
    },
  });

  const regenerate = useMutation({
    mutationFn: (variantId: string) => regenerateCreativeKit(eventId!, variantId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['creative-studio', eventId] });
    },
  });

  const refreshVariants = useMutation({
    mutationFn: () => refreshCreativeVariants(eventId!),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['creative-studio', eventId] });
    },
  });

  const refreshVariantsOnce = useCallback(() => {
    if (!eventId || refreshVariants.isPending) return;
    void refreshVariants.mutateAsync();
  }, [eventId, refreshVariants.isPending, refreshVariants.mutateAsync]);

  const needsVariantRefresh = !!query.data && query.data.variants.length < STYLE_KIT_COUNT;

  return {
    ...query,
    selectVariant,
    download,
    regenerate,
    refreshVariants,
    refreshVariantsOnce,
    needsVariantRefresh,
  };
}
