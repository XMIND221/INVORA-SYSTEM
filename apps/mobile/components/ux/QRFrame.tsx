import { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, emberGlow, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  size?: number;
  /** Lueur braise — une seule par écran billet */
  glow?: boolean;
  style?: ViewStyle;
};

/**
 * Cadre QR officiel — fond blanc pur (lisibilité scanner), padding 16.
 * Le QR lui-même n’est jamais teinté ; fourni en children.
 */
export function QRFrame({ children, size = 260, glow = true, style }: Props) {
  useTheme();
  return (
    <View style={[styles.outer, glow && emberGlow, style]}>
      <View style={[styles.frame, { width: size, height: size }]}>{children}</View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  outer: {
    alignSelf: 'center',
    borderRadius: radius.lg,
  },
  frame: {
    backgroundColor: colors.qrCanvas,
    borderRadius: radius.lg,
    padding: spacing.cardPadding,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
}));
