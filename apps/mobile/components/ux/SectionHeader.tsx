import { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { colors, fonts, spacing, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Motif "eyebrow + titre" — Accueil (serif) ou Braise (display).
 * API historique préservée ; `titleVariant` optionnel.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  style,
  titleVariant = 'serif',
  monoEyebrow = false,
}: {
  eyebrow: string;
  title?: string;
  description?: string;
  action?: ReactNode;
  style?: ViewStyle;
  titleVariant?: 'serif' | 'braise';
  monoEyebrow?: boolean;
}) {
  useTheme();
  return (
    <View style={[styles.row, style]}>
      <View style={styles.textCol}>
        <SectionEyebrow mono={monoEyebrow} style={styles.eyebrowGap}>
          {eyebrow}
        </SectionEyebrow>
        {title ? (
          <Text style={titleVariant === 'braise' ? styles.titleBraise : styles.title}>
            {title}
          </Text>
        ) : null}
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {action}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  textCol: { flex: 1, minWidth: 0 },
  eyebrowGap: { marginBottom: 2 },
  title: {
    ...typography.sectionTitle,
  },
  titleBraise: {
    ...typography.h2,
  },
  description: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
}));
