import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { readEventCoverUrl } from '@/lib/event-row-fields';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { eventMediaPublicUrl } from '@/services/cover-upload.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import { supabase } from '@/lib/supabase';
import type { CreativeStudio } from '@/types/creative';

function coverFromCreativeStudio(studio: CreativeStudio | null | undefined): string | null {
  if (!studio) return null;

  for (const variant of studio.variants) {
    const identity = variant.identity;
    if (!identity || typeof identity !== 'object') continue;
    const record = identity as Record<string, unknown>;
    const candidate = record.coverUrl ?? record.cover_url ?? record.heroUrl ?? record.hero_url;
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
  }

  for (const asset of studio.assets) {
    const path = asset.storagePath?.trim();
    if (path) {
      const kind = String(asset.kind).toLowerCase();
      if (
        kind === 'event_cover' ||
        kind.includes('cover') ||
        kind === 'mobile_share_card' ||
        kind === 'poster_a4'
      ) {
        return eventMediaPublicUrl(path);
      }
    }

    const spec = asset.spec;
    if (spec && typeof spec === 'object') {
      const record = spec as Record<string, unknown>;
      const candidate = record.coverUrl ?? record.cover_url ?? record.heroUrl;
      if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
    }
  }

  return null;
}

async function fetchEventCoverFromRow(eventId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('events')
    .select('cover_url')
    .eq('id', eventId)
    .maybeSingle();

  if (error) throw error;
  return readEventCoverUrl(data as Record<string, unknown> | null);
}

type Options = {
  eventId: string;
  eventCoverUrl?: string | null;
  creativeStudio?: CreativeStudio | null;
};

/** Couverture événement — RPC, ligne events, paramètres hub, studio créatif. */
export function useEventCoverUri({ eventId, eventCoverUrl, creativeStudio }: Options): string | null {
  const known = resolveEventCoverUri(eventCoverUrl, coverFromCreativeStudio(creativeStudio));
  const needsNetwork = Boolean(eventId) && !known;

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: needsNetwork,
    staleTime: 60_000,
  });

  const rowQuery = useQuery({
    queryKey: ['event-cover-row', eventId],
    queryFn: () => fetchEventCoverFromRow(eventId),
    enabled: needsNetwork,
    staleTime: 60_000,
  });

  return useMemo(
    () =>
      resolveEventCoverUri(
        eventCoverUrl,
        settingsQuery.data?.coverUrl,
        rowQuery.data,
        coverFromCreativeStudio(creativeStudio),
      ),
    [eventCoverUrl, settingsQuery.data?.coverUrl, rowQuery.data, creativeStudio],
  );
}
