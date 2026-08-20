import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type SegmentOption<T extends string = string> = {
  value: T;
  label: string;
};

type Props<T extends string = string> = {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: ViewStyle;
};

/** SegmentedControl — 2 à 3 segments max. */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  style,
}: Props<T>) {
  useTheme();
  return (
    <View style={[styles.track, style]} accessibilityRole="tablist">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <PressableClean
            key={opt.value}
            style={[styles.segment, active && styles.segmentActive]}
            onPress={() => {
              if (opt.value === value) return;
              hapticSelection();
              onChange(opt.value);
            }}
            pressedOpacity={0.9}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
              {opt.label}
            </Text>
          </PressableClean>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  track: {
    flexDirection: 'row',
    padding: 3,
    backgroundColor: colors.surfaceInteractive,
    borderRadius: radius.packageMd,
    gap: 2,
  },
  segment: {
    flex: 1,
    height: 34,
    borderRadius: radius.packageSm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  segmentActive: {
    backgroundColor: colors.surfaceElevated,
    ...shadows.e1,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.accentText,
  },
}));
