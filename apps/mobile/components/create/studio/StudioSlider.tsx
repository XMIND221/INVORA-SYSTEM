import Slider from '@react-native-community/slider';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  formatValue?: (v: number) => string;
  onChange: (v: number) => void;
};

export function StudioSlider({
  label,
  value,
  min,
  max,
  step = 0.01,
  formatValue,
  onChange,
}: Props) {
  useTheme();
  const ratio = (value - min) / (max - min);
  const display = formatValue ? formatValue(value) : `${Math.round(ratio * 100)}%`;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{display}</Text>
      </View>
      <Slider
        style={styles.slider}
        value={value}
        minimumValue={min}
        maximumValue={max}
        step={step}
        minimumTrackTintColor={colors.foreground}
        maximumTrackTintColor={colors.border}
        thumbTintColor={Platform.OS === 'ios' ? colors.foreground : colors.foreground}
        onValueChange={onChange}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.foreground,
  },
  value: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
  },
  slider: {
    width: '100%',
    height: 32,
  },
}));
