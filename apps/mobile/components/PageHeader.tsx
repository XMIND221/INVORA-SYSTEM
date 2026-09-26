import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Header section inline — Space Grotesk (chrome Braise).
 * @deprecated Préférer InvoraPageHeader pour les pages branded.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
}) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <View style={styles.main}>
        <SectionEyebrow style={styles.eyebrow}>{eyebrow}</SectionEyebrow>
        {typeof title === 'string' ? <Text style={styles.title}>{title}</Text> : title}
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {action}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  main: { flex: 1, minWidth: 0 },
  eyebrow: { marginBottom: 2 },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: 0.15,
    color: colors.textPrimary,
  },
  description: {
    marginTop: spacing.sm,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
    fontFamily: fonts.sans,
    maxWidth: 280,
  },
}));
