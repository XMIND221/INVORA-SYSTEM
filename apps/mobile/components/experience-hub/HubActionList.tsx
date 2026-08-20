import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { PremiumEmptyState } from '@/components/states/PremiumEmptyState';
import type { EmptyStatePreset } from '@/lib/empty-state-presets';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type HubActionItem = {
  id: string;
  label: string;
  value: string;
  impact?: string;
  nextAction?: string;
  onPress?: () => void;
};

type Props = {
  title?: string;
  items: HubActionItem[];
  emptyLabel?: string;
  emptyPreset?: EmptyStatePreset;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
};

export function HubActionList({
  title,
  items,
  emptyLabel = 'Rien à afficher',
  emptyPreset,
  emptyActionLabel,
  onEmptyAction,
}: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {items.length === 0 ? (
        emptyPreset && onEmptyAction ? (
          <PremiumEmptyState {...emptyPreset} onAction={onEmptyAction} />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTxt}>{emptyLabel}</Text>
            {emptyActionLabel && onEmptyAction ? (
              <PressableClean style={styles.emptyBtn} onPress={onEmptyAction} pressedOpacity={0.88}>
                <Text style={styles.emptyBtnTxt}>{emptyActionLabel}</Text>
              </PressableClean>
            ) : null}
          </View>
        )
      ) : (
        <View style={styles.list}>
          {items.map((item) => {
            const inner = (
              <>
                <View style={styles.rowMain}>
                  <Text style={styles.label} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={styles.value}>{item.value}</Text>
                </View>
                {item.impact || item.nextAction ? (
                  <View style={styles.rowMeta}>
                    {item.impact ? <Text style={styles.impact}>{item.impact}</Text> : null}
                    {item.nextAction ? (
                      <Text style={styles.nextAction}>{item.nextAction}</Text>
                    ) : null}
                  </View>
                ) : null}
                {item.onPress ? (
                  <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} style={styles.chevron} />
                ) : null}
              </>
            );

            if (item.onPress) {
              return (
                <PressableClean key={item.id} style={styles.card} onPress={item.onPress} pressedOpacity={0.94}>
                  {inner}
                </PressableClean>
              );
            }
            return (
              <View key={item.id} style={styles.card}>
                {inner}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  list: { gap: spacing.sm },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 56,
  },
  rowMain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  label: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  rowMeta: { marginTop: spacing.xs, flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  impact: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, flex: 1 },
  nextAction: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.mutedForeground },
  chevron: { position: 'absolute', right: spacing.md, top: '50%', marginTop: -8 },
  empty: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
  },
  emptyTxt: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, textAlign: 'center' },
  emptyBtn: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.foreground,
    minHeight: 44,
    justifyContent: 'center',
  },
  emptyBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.background },
}));
