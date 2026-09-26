import { Text, View } from 'react-native';
import { JourJLiveStrip } from '@/components/event-hub/JourJLiveStrip';
import { JourJTeamPanel } from '@/components/event-hub/JourJTeamPanel';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle?: string;
  entered: number;
  denied: number;
  agents: number;
  scannersOn: number;
  onOpenScanner: () => void;
  onRefresh: () => void;
  readOnly?: boolean;
  /** établissement = FALCON / INV-FAL — événement = Sécurité / INV-SEC */
  variant?: 'venue' | 'event';
};

/**
 * Jour J / Terrain — live · Scanner · agents.
 */
export function JourJView({
  eventId,
  eventTitle,
  entered,
  denied,
  agents,
  scannersOn,
  onOpenScanner,
  onRefresh,
  readOnly = false,
  variant = 'event',
}: Props) {
  useTheme();

  return (
    <View style={styles.wrap}>
      <JourJLiveStrip
        metrics={[
          { value: entered, label: 'Entrées', tone: 'ok' },
          { value: denied, label: 'Refus', tone: denied > 0 ? 'bad' : 'muted' },
          { value: agents, label: 'Agents', tone: 'warm' },
          { value: scannersOn, label: 'On', tone: 'teal' },
        ]}
      />

      {readOnly ? (
        <Text style={styles.readOnly}>Événement clôturé — scan désactivé.</Text>
      ) : (
        <CtaButton label="Scanner" variant="braise" onPress={onOpenScanner} />
      )}

      <JourJTeamPanel
        eventId={eventId}
        eventTitle={eventTitle}
        onRefresh={onRefresh}
        readOnly={readOnly}
        variant={variant}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingTop: spacing.xs, paddingBottom: spacing.xl },
  readOnly: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
}));
