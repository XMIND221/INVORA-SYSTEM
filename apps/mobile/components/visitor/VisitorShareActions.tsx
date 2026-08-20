import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { feedback } from '@/lib/feedback';
import {
  shareComeWithMe,
  shareEventPublic,
  shareVenuePublic,
  type VisitorShareEventInput,
  type VisitorShareVenueInput,
} from '@/lib/visitor-share';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Mode = 'venue' | 'event';

type Props = {
  mode: Mode;
  venue?: VisitorShareVenueInput;
  event: VisitorShareEventInput;
  /** Affiche « Viens avec moi » (surfaces visiteur uniquement). */
  showComeWithMe?: boolean;
  /** Jetons à exclure du message (Wallet). */
  forbiddenSecrets?: Array<string | null | undefined>;
};

/**
 * Actions partage visiteur — Partager + Viens avec moi.
 * Jamais de QR / access code / secureLink.
 */
export function VisitorShareActions({
  mode,
  venue,
  event,
  showComeWithMe = true,
  forbiddenSecrets = [],
}: Props) {
  useTheme();
  async function onShare() {
    const result =
      mode === 'venue' && venue
        ? await shareVenuePublic(venue)
        : await shareEventPublic(event, forbiddenSecrets);
    if (result === 'blocked') {
      feedback.error('Partage bloqué : données privées détectées.');
      return;
    }
    if (result === 'unavailable') {
      feedback.error('Partage indisponible sur cet appareil.');
    }
  }

  async function onComeWithMe() {
    const result = await shareComeWithMe(event, forbiddenSecrets);
    if (result === 'blocked') {
      feedback.error('Partage bloqué : données privées détectées.');
      return;
    }
    if (result === 'unavailable') {
      feedback.error('Partage indisponible sur cet appareil.');
    }
  }

  const shareLabel =
    mode === 'venue' ? 'Partager l’établissement' : 'Partager l’événement';

  return (
    <View style={styles.wrap}>
      <PressableClean
        style={styles.btn}
        onPress={() => void onShare()}
        pressedOpacity={0.88}
        accessibilityRole="button"
        accessibilityLabel={shareLabel}
      >
        <InvoraIcon name="share" size={18} color={colors.foreground} />
        <Text style={styles.btnLabel}>Partager</Text>
      </PressableClean>
      {showComeWithMe ? (
        <PressableClean
          style={styles.btn}
          onPress={() => void onComeWithMe()}
          pressedOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel="Inviter quelqu’un à venir avec moi"
        >
          <InvoraIcon name="heart" size={18} color={colors.foreground} />
          <Text style={styles.btnLabel}>Viens avec moi</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  btn: {
    flexGrow: 1,
    minWidth: 140,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  btnLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
}));
