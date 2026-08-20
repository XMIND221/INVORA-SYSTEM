import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { linesForFamily, type CreativeFamilyId, type CreativeLineId } from '@/lib/signature-studio/lines';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  familyId: CreativeFamilyId;
  selectedLineId: CreativeLineId | 'all';
  onSelect: (lineId: CreativeLineId | 'all') => void;
};

export function CreativeLinePills({ familyId, selectedLineId, onSelect }: Props) {
  useTheme();
  const lines = linesForFamily(familyId);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      <PressableClean
        style={[styles.pill, selectedLineId === 'all' && styles.pillActive]}
        onPress={() => {
          hapticLight();
          onSelect('all');
        }}
      >
        <Text style={[styles.pillTxt, selectedLineId === 'all' && styles.pillTxtActive]}>Toutes</Text>
      </PressableClean>
      {lines.map((line) => {
        const active = selectedLineId === line.id;
        return (
          <PressableClean
            key={line.id}
            style={[styles.pill, active && styles.pillActive, active && { borderColor: line.accent }]}
            onPress={() => {
              hapticLight();
              onSelect(line.id);
            }}
          >
            <Text style={[styles.pillTxt, active && styles.pillTxtActive]}>{line.label}</Text>
          </PressableClean>
        );
      })}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  row: { gap: spacing.xs, paddingBottom: spacing.xs, marginBottom: spacing.sm },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  pillActive: { borderWidth: 2 },
  pillTxt: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  pillTxtActive: { fontFamily: fonts.sansMedium, color: colors.foreground },
}));
