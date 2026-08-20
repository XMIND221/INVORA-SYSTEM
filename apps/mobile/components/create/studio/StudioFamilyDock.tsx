import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CREATIVE_FAMILIES, type CreativeFamilyId } from '@/lib/signature-studio/lines';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const FAMILY_GLYPH: Record<CreativeFamilyId, string> = {
  emotion: '♥',
  prestige: '◆',
  culture: '✦',
  scene: '⚡',
  pro: '▣',
};

type Props = {
  selectedFamilyId: CreativeFamilyId;
  onSelect: (familyId: CreativeFamilyId) => void;
};

/** 5 univers — une rangée fixe, zéro scroll */
export function StudioFamilyDock({ selectedFamilyId, onSelect }: Props) {
  useTheme();
  return (
    <View style={styles.row}>
      {CREATIVE_FAMILIES.map((family) => {
        const active = selectedFamilyId === family.id;
        return (
          <PressableClean
            key={family.id}
            style={[styles.cell, active && styles.cellActive]}
            onPress={() => {
              hapticLight();
              onSelect(family.id);
            }}
          >
            <View
              style={[
                styles.glyphRing,
                { borderColor: active ? family.accent : colors.border },
                active && { backgroundColor: `${family.accent}18` },
              ]}
            >
              <Text style={[styles.glyph, active && { color: family.accent }]}>
                {FAMILY_GLYPH[family.id]}
              </Text>
            </View>
            <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
              {family.label}
            </Text>
          </PressableClean>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: { flexDirection: 'row', gap: 4 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  cellActive: {},
  glyphRing: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: { fontSize: 14, color: colors.mutedForeground },
  label: {
    marginTop: 3,
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 0.3,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  labelActive: { fontFamily: fonts.sansSemiBold, color: colors.foreground },
}));
