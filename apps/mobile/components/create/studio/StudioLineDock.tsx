import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { linesForFamily, type CreativeFamilyId, type CreativeLineId } from '@/lib/signature-studio/lines';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  familyId: CreativeFamilyId;
  selectedLineId: CreativeLineId;
  onSelect: (lineId: CreativeLineId) => void;
};

/** 3 lignes sous une famille — rangée fixe */
export function StudioLineDock({ familyId, selectedLineId, onSelect }: Props) {
  useTheme();
  const lines = linesForFamily(familyId);

  return (
    <View style={styles.row}>
      {lines.map((line) => {
        const active = selectedLineId === line.id;
        return (
          <PressableClean
            key={line.id}
            style={[
              styles.pill,
              active && styles.pillActive,
              active && { borderColor: line.accent, backgroundColor: `${line.accent}14` },
            ]}
            onPress={() => {
              hapticLight();
              onSelect(line.id);
            }}
          >
            <Text style={[styles.txt, active && styles.txtActive]} numberOfLines={1}>
              {line.label}
            </Text>
          </PressableClean>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: { flexDirection: 'row', gap: 6, marginTop: 6 },
  pill: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  pillActive: { borderWidth: 1.5 },
  txt: { fontFamily: fonts.sans, fontSize: 9, color: colors.mutedForeground },
  txtActive: { fontFamily: fonts.sansSemiBold, color: colors.foreground },
}));
