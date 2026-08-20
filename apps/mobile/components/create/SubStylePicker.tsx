import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { SubStyle } from '@/lib/design-substyles';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  subStyles: SubStyle[];
  selectedId: string | null;
  onSelect: (sub: SubStyle) => void;
};

/** Affinage visuel — 5 nuances par style (ne remplace pas le choix des 10 Style Kits) */
export function SubStylePicker({ subStyles, selectedId, onSelect }: Props) {
  useTheme();
  const activeId = selectedId ?? subStyles[0]?.id;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Affinage</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {subStyles.map((sub) => {
          const active = sub.id === activeId;
          return (
            <PressableClean
              key={sub.id}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => {
                hapticLight();
                onSelect(sub);
              }}
            >
              <Text style={[styles.chipTitle, active && styles.chipTitleActive]}>{sub.label}</Text>
              <Text style={[styles.chipMeta, active && styles.chipMetaActive]} numberOfLines={1}>
                {sub.description}
              </Text>
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginTop: spacing.sm, marginBottom: spacing.md },
  label: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  chip: {
    width: 140,
    padding: spacing.sm,
    marginRight: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: { borderColor: colors.foreground, backgroundColor: colors.foreground },
  chipTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  chipTitleActive: { color: colors.background },
  chipMeta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground },
  chipMetaActive: { color: colors.background, opacity: 0.85 },
}));
