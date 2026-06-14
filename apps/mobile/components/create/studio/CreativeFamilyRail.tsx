import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CREATIVE_FAMILIES, type CreativeFamilyId } from '@/lib/signature-studio/lines';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  selectedFamilyId: CreativeFamilyId | 'all';
  counts: Partial<Record<CreativeFamilyId, number>>;
  onSelect: (familyId: CreativeFamilyId | 'all') => void;
};

export function CreativeFamilyRail({ selectedFamilyId, counts, onSelect }: Props) {
  return (
    <View style={styles.block}>
      <Text style={styles.label}>Univers créatif</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <PressableClean
          style={[styles.chip, selectedFamilyId === 'all' && styles.chipActive]}
          onPress={() => {
            hapticLight();
            onSelect('all');
          }}
        >
          <Text style={[styles.chipTxt, selectedFamilyId === 'all' && styles.chipTxtActive]}>Tout voir</Text>
        </PressableClean>
        {CREATIVE_FAMILIES.map((family) => {
          const active = selectedFamilyId === family.id;
          const count = counts[family.id] ?? 0;
          return (
            <PressableClean
              key={family.id}
              style={[
                styles.chip,
                active && styles.chipActive,
                active && { borderColor: family.accent },
              ]}
              onPress={() => {
                hapticLight();
                onSelect(family.id);
              }}
            >
              <View style={[styles.dot, { backgroundColor: family.accent }]} />
              <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{family.label}</Text>
              {count > 0 ? <Text style={styles.count}>{count}</Text> : null}
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.sm },
  label: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  row: { gap: spacing.xs, paddingBottom: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: { borderWidth: 2, backgroundColor: colors.muted },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  chipTxtActive: { color: colors.foreground },
  count: { fontFamily: fonts.sans, fontSize: 9, color: colors.mutedForeground },
});
