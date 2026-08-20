import { StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  style?: ViewStyle;
  /** Marge verticale autour du filet */
  inset?: boolean;
};

/** Filet horizontal estompé aux extrémités — séparateur de section / carte. */
export function FadingRule({ style, inset }: Props) {
  useTheme();
  return (
    <View
      style={[styles.host, inset && styles.inset, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <LinearGradient
        colors={[...gradients.fadingRule]}
        locations={[0, 0.12, 0.88, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.line}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  host: {
    height: 1,
    width: '100%',
    overflow: 'hidden',
  },
  inset: {
    marginVertical: spacing.sm,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
}));
