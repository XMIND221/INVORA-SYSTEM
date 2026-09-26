import { View } from 'react-native';
import { JourJTeamPanel } from '@/components/event-hub/JourJTeamPanel';
import { spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle?: string;
  categorySlug?: string;
  onRefresh: () => void;
  hideJourJLink?: boolean;
  readOnly?: boolean;
};

/** Même liste agents épurée que Jour J. */
export function EquipeWorkspace({ eventId, eventTitle, onRefresh, readOnly = false }: Props) {
  useTheme();

  return (
    <View style={styles.wrap}>
      <JourJTeamPanel
        eventId={eventId}
        eventTitle={eventTitle}
        onRefresh={onRefresh}
        readOnly={readOnly}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.lg },
}));
