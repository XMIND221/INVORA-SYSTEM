import { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  showBrand?: boolean;
  brandActions?: ReactNode;
  preTitle?: ReactNode;
  footer?: ReactNode;
  size?: 'hero' | 'page';
  warm?: boolean;
  /** Eyebrow mono Braise (défaut Accueil) */
  monoEyebrow?: boolean;
  /** Limite de lignes du sous-titre (défaut 3). */
  subtitleNumberOfLines?: number;
  style?: ViewStyle;
};

/**
 * En-tête de page chrome INVORA — Space Grotesk display + Manrope.
 * API historique préservée (warm, hero, brand…).
 */
export function InvoraPageHeader({
  eyebrow,
  title,
  subtitle,
  showBrand = true,
  brandActions,
  preTitle,
  footer,
  size = 'page',
  warm,
  monoEyebrow = false,
  subtitleNumberOfLines = 3,
  style,
}: Props) {
  useTheme();
  return (
    <View style={[styles.wrap, style]}>
      {showBrand ? (
        <View style={styles.topBar}>
          <InvoraBrandMark
            variant="symbole"
            height={size === 'hero' ? 40 : 36}
            luminous
            animated
            chroma
          />
          {brandActions ? <View style={styles.actions}>{brandActions}</View> : null}
        </View>
      ) : null}
      {preTitle}
      {eyebrow ? (
        <SectionEyebrow mono={monoEyebrow} style={styles.eyebrow}>
          {eyebrow}
        </SectionEyebrow>
      ) : null}
      <Text
        style={[styles.title, size === 'hero' && styles.titleHero, warm && styles.titleWarm]}
        numberOfLines={2}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={subtitleNumberOfLines}>
          {subtitle}
        </Text>
      ) : null}
      {footer}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(212,175,55,0.22)',
    marginBottom: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: { marginBottom: 0 },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: 0.25,
    color: colors.textPrimary,
    marginTop: 2,
  },
  titleHero: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: 0.35,
  },
  titleWarm: {
    color: colors.warmForeground,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    letterSpacing: 0.15,
    color: colors.textSecondary,
  },
}));
