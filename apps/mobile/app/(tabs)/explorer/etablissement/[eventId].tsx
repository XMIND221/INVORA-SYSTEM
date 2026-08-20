import { useLocalSearchParams } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { FavoriteToggleButton } from '@/components/visitor/FavoriteToggleButton';
import { PublicVenueOffersWorkspace } from '@/components/visitor/PublicVenueOffersWorkspace';
import { usePublishedVenueProfile } from '@/hooks/usePublishedVenueProfile';

export default function ExplorerEtablissementOffresScreen() {
  const { eventId, title } = useLocalSearchParams<{ eventId: string; title?: string }>();
  const id = eventId ? String(eventId) : '';
  const { venue } = usePublishedVenueProfile(id);
  const displayTitle = venue?.title || title || 'Établissement';

  return (
    <MobileShell
      scroll={false}
      header={
        <ScreenHeader
          back="/(tabs)/explorer"
          eyebrow="Explorer"
          title={displayTitle}
          right={id ? <FavoriteToggleButton eventId={id} title={displayTitle} /> : undefined}
        />
      }
    >
      <PublicVenueOffersWorkspace />
    </MobileShell>
  );
}
