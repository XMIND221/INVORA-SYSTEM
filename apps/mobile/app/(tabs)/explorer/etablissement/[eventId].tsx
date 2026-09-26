import { useLocalSearchParams } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { FavoriteToggleButton } from '@/components/visitor/FavoriteToggleButton';
import { PublicVenueOffersWorkspace } from '@/components/visitor/PublicVenueOffersWorkspace';
import { usePublishedVenueProfile } from '@/hooks/usePublishedVenueProfile';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function ExplorerEtablissementOffresScreen() {
  useTheme();
  const { eventId, title } = useLocalSearchParams<{ eventId: string; title?: string }>();
  const id = eventId ? String(eventId) : '';
  const { venue } = usePublishedVenueProfile(id);
  const displayTitle = venue?.title || title || 'Établissement';

  return (
    <MobileShell
      scroll={false}
      ambient={false}
      style={{ backgroundColor: colors.bgBase, paddingBottom: 0 }}
      header={
        <ScreenHeader
          back="/(tabs)/explorer"
          transparent
          tone="light"
          brand
          right={
            venue?.id ? <FavoriteToggleButton eventId={venue.id} title={displayTitle} /> : undefined
          }
        />
      }
    >
      <PublicVenueOffersWorkspace />
    </MobileShell>
  );
}
