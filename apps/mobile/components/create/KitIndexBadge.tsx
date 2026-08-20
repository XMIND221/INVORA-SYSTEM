import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { formatKitIndex } from '@/lib/branding-resolver';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  index: number;
  style?: ViewStyle;
  /** Contraste sur aperçu live */
  variant?: 'light' | 'dark';
};

export function KitIndexBadge({ index, style, variant = 'dark' }: Props) {
  useTheme();
  const light = variant === 'light';
  return (
    <View
      style={[
        styles.badge,
        light ? styles.badgeLight : styles.badgeDark,
        style,
      ]}
    >
      <Text style={[styles.txt, light ? styles.txtLight : styles.txtDark]}>
        {formatKitIndex(index)}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  badge: {
    position: 'absolute',
    top: 6,
    left: 6,
    zIndex: 2,
    minWidth: 26,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDark: {
    backgroundColor: 'rgba(0,0,0,0.72)',
  },
  badgeLight: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  txt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  txtDark: { color: colors.foreground },
  txtLight: { color: colors.foreground },
}));
