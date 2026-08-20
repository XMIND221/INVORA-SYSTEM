import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  subtitle?: string;
  count?: number;
  accent?: string;
  children: ReactNode;
};

export function AccessConfigSection({ title, subtitle, count, accent = colors.gold, children }: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <View style={[styles.bar, { backgroundColor: accent }]} />
        <View style={styles.headCopy}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {count != null ? (
              <View style={[styles.badge, { borderColor: `${accent}55` }]}>
                <Text style={[styles.badgeTxt, { color: accent }]}>{count}</Text>
              </View>
            ) : null}
          </View>
          {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
        </View>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  head: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  bar: { width: 3, borderRadius: 2, minHeight: 36 },
  headCopy: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
    letterSpacing: 0.2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: colors.card,
  },
  badgeTxt: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  sub: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.mutedForeground },
  body: { gap: spacing.xs },
}));
