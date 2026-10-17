import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  hint?: string;
  step?: number;
  count?: number;
  children?: ReactNode;
};

export function VoraxSection({ title, hint, step, count, children }: Props) {
  useTheme();
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        {step != null ? <Text style={styles.step}>{String(step).padStart(2, '0')}</Text> : null}
        <View style={styles.flex}>
          <Text style={styles.title}>{title}</Text>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
        {count != null ? (
          <View style={styles.count}>
            <Text style={styles.countTxt}>{count}</Text>
          </View>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  section: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  step: {
    marginTop: 4,
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.8,
    color: colors.accent,
  },
  flex: { flex: 1, minWidth: 0 },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  hint: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  count: {
    minWidth: 26,
    height: 26,
    marginTop: 2,
    paddingHorizontal: 8,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
  countTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
}));
