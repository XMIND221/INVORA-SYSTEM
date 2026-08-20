import { View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  style?: ViewStyle;
  /** Pulsation douce (ex. billet pending) — purement visuelle */
  pulse?: boolean;
};

/**
 * Filet braise 1 px — signature INVORA en haut des surfaces élevées / KPI principal.
 */
export function EmberHairline({ style }: Props) {
  const { isDark } = useTheme();
  return (
    <View
      style={[styles.host, !isDark && styles.hostLight, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <LinearGradient
        colors={[...gradients.emberHairline]}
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
  hostLight: {
    height: 2,
  },
  line: {
    flex: 1,
    height: '100%',
    backgroundColor: colors.accent,
  },
}));
