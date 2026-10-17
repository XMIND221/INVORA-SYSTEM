import { ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { hapticLight } from '@/lib/haptics';
import {
  socialPaletteChoices,
  socialPaletteSwatch,
  type SocialPaletteId,
} from '@/lib/glass/social-palette';

type Props = {
  familyId?: string | null;
  value: SocialPaletteId;
  onChange: (id: SocialPaletteId) => void;
};

/** Sélecteur des palettes officielles — famille, puis 10 thèmes signature. */
export function SocialPalettePicker({ familyId, value, onChange }: Props) {
  useTheme();
  const choices = socialPaletteChoices();
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Palette</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {choices.map((choice) => {
          const swatch = socialPaletteSwatch(choice.id, familyId);
          const selected = choice.id === value;
          return (
            <PressableClean
              key={choice.id}
              accessibilityRole="button"
              accessibilityLabel={choice.name}
              accessibilityState={{ selected }}
              onPress={() => {
                if (choice.id === value) return;
                hapticLight();
                onChange(choice.id);
              }}
              style={styles.choice}
            >
              <LinearGradient
                colors={swatch.colors as [string, string, ...string[]]}
                locations={swatch.locations as [number, number, ...number[]]}
                start={swatch.start}
                end={swatch.end}
                style={[styles.swatch, selected && styles.swatchOn]}
              />
              <Text style={[styles.name, selected && styles.nameOn]} numberOfLines={1}>
                {choice.name}
              </Text>
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: 6,
  },
  label: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.4,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  row: {
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  choice: {
    width: 64,
    alignItems: 'center',
    gap: 4,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  swatchOn: {
    borderWidth: 2,
    borderColor: colors.foreground,
  },
  name: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  nameOn: {
    fontFamily: fonts.sansSemiBold,
    color: colors.textPrimary,
  },
}));
