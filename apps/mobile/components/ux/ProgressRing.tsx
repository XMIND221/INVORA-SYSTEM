import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  current: number;
  total: number;
  label?: string;
  accent?: string;
  size?: number;
  style?: ViewStyle;
};

/** Anneau de progression — réclamés / total invités. */
export function ProgressRing({
  current,
  total,
  label,
  accent = colors.gold,
  size = 72,
  style,
}: Props) {
  useTheme();
  const safeTotal = Math.max(total, 1);
  const pct = Math.min(1, Math.max(0, current / safeTotal));
  const stroke = 5;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - pct);

  return (
    <View style={[styles.wrap, style]}>
      <Svg width={size} height={size}>
        <Circle cx={cx} cy={cx} r={r} stroke={`${accent}33`} strokeWidth={stroke} fill="none" />
        <Circle
          cx={cx}
          cy={cx}
          r={r}
          stroke={accent}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${cx}, ${cx}`}
        />
      </Svg>
      <View style={[styles.center, { width: size, height: size }]}>
        <Text style={[styles.ratio, { color: accent }]}>
          {current}
          <Text style={styles.ratioMuted}>/{total}</Text>
        </Text>
      </View>
      {label ? (
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratio: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
  },
  ratioMuted: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.mutedForeground,
    letterSpacing: 0.3,
  },
}));
