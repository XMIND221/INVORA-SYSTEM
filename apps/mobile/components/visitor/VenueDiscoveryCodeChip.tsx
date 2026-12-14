import * as Clipboard from 'expo-clipboard';
import { Text, View, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { feedback } from '@/lib/feedback';
import { normalizeVenueLieuCode } from '@/lib/venue-discovery-key';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  code: string | null | undefined;
  style?: ViewStyle;
  /** Variante vitrine sombre vs cartes claires. */
  variant?: 'vitrine' | 'default';
};

/** Bandeau code LIEU — copier en un tap. */
export function VenueDiscoveryCodeChip({ code, style, variant = 'default' }: Props) {
  useTheme();
  const raw = code?.trim();
  if (!raw) return null;
  const label = normalizeVenueLieuCode(raw);

  async function copy() {
    await Clipboard.setStringAsync(label);
    feedback.success('Code LIEU copié.');
  }

  const dark = variant === 'vitrine';

  if (dark) {
    return (
      <PressableClean
        onPress={() => void copy()}
        pressedOpacity={0.86}
        accessibilityRole="button"
        accessibilityLabel={`Code découverte ${label}, copier`}
        style={[styles.wrapVitrinePill, style]}
      >
        <Text style={styles.kickerVitrinePill}>Code découverte :</Text>
        <Text style={styles.codeVitrinePill} numberOfLines={1}>
          {label}
        </Text>
        <InvoraIcon name="copy-link" size={13} color="#B9A6F7" />
      </PressableClean>
    );
  }

  return (
    <PressableClean
      onPress={() => void copy()}
      pressedOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={`Code établissement ${label}, copier`}
      style={[styles.wrap, dark && styles.wrapVitrine, style]}
    >
      <Text style={[styles.kicker, dark && styles.kickerVitrine]}>Code établissement</Text>
      <View style={styles.row}>
        <Text style={[styles.code, dark && styles.codeVitrine]} numberOfLines={1}>
          {label}
        </Text>
        <InvoraIcon name="copy-link" size={14} color={dark ? colors.gold : colors.accent} />
      </View>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignSelf: 'flex-start',
    gap: 2,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.35)',
    backgroundColor: colors.surfaceElevated,
  },
  wrapVitrine: {
    backgroundColor: 'rgba(11,14,19,0.55)',
    borderColor: 'rgba(157,136,230,0.42)',
  },
  wrapVitrinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: '#1C1A28',
    borderWidth: 1,
    borderColor: 'rgba(185,166,247,0.28)',
  },
  kickerVitrinePill: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: '#A8ADB8',
  },
  codeVitrinePill: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.8,
    color: '#BBB0D6',
  },
  kicker: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  kickerVitrine: {
    color: 'rgba(255,248,238,0.65)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  code: {
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.gold,
  },
  codeVitrine: {
    color: colors.gold,
  },
}));
