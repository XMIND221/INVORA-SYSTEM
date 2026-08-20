import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type BadgeTone = 'neutral' | 'accent' | 'pro' | 'success' | 'warning' | 'error';

type Props = {
  label: string;
  tone?: BadgeTone;
  /** Préfixe texte (✓ / ! / ✕) — couleur seule interdite pour le statut */
  icon?: string;
  style?: ViewStyle;
};

/** Badge / statut chrome Braise — hauteur 24, pill. */
export function Badge({ label, tone = 'neutral', icon, style }: Props) {
  useTheme();
  const TONE: Record<BadgeTone, { bg: string; fg: string; defaultIcon?: string }> = {
    neutral: { bg: colors.surfaceInteractive, fg: colors.textSecondary },
    accent: { bg: colors.accentSubtle, fg: colors.accentText },
    pro: { bg: colors.accent2Subtle, fg: colors.accent2Text, defaultIcon: '✓' },
    success: { bg: colors.successSubtle, fg: colors.success, defaultIcon: '✓' },
    warning: { bg: colors.warningSubtle, fg: colors.warning, defaultIcon: '!' },
    error: { bg: colors.errorSubtle, fg: colors.error, defaultIcon: '✕' },
  };
  const t = TONE[tone];
  const mark = icon ?? (tone === 'neutral' || tone === 'accent' ? undefined : t.defaultIcon);

  return (
    <View
      style={[styles.wrap, { backgroundColor: t.bg }, style]}
      accessibilityRole="text"
      accessibilityLabel={label}
    >
      {mark ? <Text style={[styles.icon, { color: t.fg }]}>{mark}</Text> : null}
      <Text style={[styles.label, { color: t.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    height: 24,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
  },
  icon: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
  },
});
