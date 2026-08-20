import { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  style?: ViewStyle;
  intensity?: number;
  padded?: boolean;
};

/** Panneau glass — mission hub, modals premium. */
export function GlassPanel({ children, style, intensity = 48, padded = true }: Props) {
  const { isDark } = useTheme();
  return (
    <View style={[styles.shell, style]}>
      <BlurView
        intensity={Platform.OS === 'ios' ? intensity : Math.round(intensity * 0.7)}
        tint={isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
        experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
      />
      <View style={[styles.inner, padded && styles.padded]}>{children}</View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  inner: {
    position: 'relative',
  },
  padded: {
    padding: spacing.md,
  },
}));
