import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts, typeScale,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Verdicts scanner — palette dédiée, indépendante de Braise/Lagune.
 * Présentation seule : aucune validation métier ici.
 */
export type ScannerVerdictKind =
  | 'valid'
  | 'denied'
  | 'used'
  | 'invalid'
  | 'error'
  | 'pending';

type Props = {
  kind: ScannerVerdictKind;
  /** Mot principal (VALIDÉ / REFUSÉ / EN ATTENTE…) — fourni par l’appelant */
  title: string;
  subtitle?: string;
  /** Mode bandeau compact vs plein écran */
  layout?: 'fullscreen' | 'banner';
  style?: ViewStyle;
};

const KIND_STYLE: Record<
  ScannerVerdictKind,
  { bg: string; ink: string; mark: string }
> = {
  valid: {
    bg: colors.scannerValidBg,
    ink: colors.scannerValidInk,
    mark: '✓',
  },
  denied: {
    bg: colors.scannerDeniedBg,
    ink: colors.scannerDeniedInk,
    mark: '✕',
  },
  used: {
    bg: colors.scannerDeniedBg,
    ink: colors.scannerDeniedInk,
    mark: '✕',
  },
  invalid: {
    bg: colors.scannerDeniedBg,
    ink: colors.scannerDeniedInk,
    mark: '✕',
  },
  error: {
    bg: colors.warningSubtle,
    ink: colors.warning,
    mark: '!',
  },
  pending: {
    bg: colors.bgSecondary,
    ink: colors.warning,
    mark: '…',
  },
};

export function ScannerVerdict({
  kind,
  title,
  subtitle,
  layout = 'fullscreen',
  style,
}: Props) {
  useTheme();
  const t = KIND_STYLE[kind];
  const compact = layout === 'banner';

  return (
    <View
      style={[
        styles.base,
        compact ? styles.banner : styles.fullscreen,
        { backgroundColor: t.bg },
        style,
      ]}
      accessibilityRole="alert"
      accessibilityLabel={`${title}${subtitle ? `. ${subtitle}` : ''}`}
    >
      <Text style={[styles.mark, { color: t.ink }, compact && styles.markBanner]}>{t.mark}</Text>
      <Text style={[styles.title, { color: t.ink }, compact && styles.titleBanner]} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[styles.subtitle, { color: t.ink }, compact && styles.subtitleBanner]}
          numberOfLines={compact ? 2 : 4}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullscreen: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 24,
    gap: 12,
  },
  banner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 56,
  },
  mark: {
    fontFamily: fonts.display,
    fontSize: 72,
    lineHeight: 76,
  },
  markBanner: {
    fontSize: 28,
    lineHeight: 32,
  },
  title: {
    ...typeScale.verdict,
    textAlign: 'center',
  },
  titleBanner: {
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    opacity: 0.9,
    maxWidth: 320,
  },
  subtitleBanner: {
    width: '100%',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'left',
  },
}));
