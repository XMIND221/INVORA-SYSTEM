import { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  /** Padding interne — défaut package cardPadding */
  padded?: boolean;
  /** Élévation e2 */
  elevated?: boolean;
  accessibilityLabel?: string;
};

/**
 * Carte silhouette arche INVORA (coins hauts 24 / bas 10).
 * Pour lieux / expériences — pas pour tickets (document).
 */
export function ArchCard({
  children,
  onPress,
  style,
  padded = true,
  elevated = false,
  accessibilityLabel,
}: Props) {
  useTheme();
  const cardStyle = [
    styles.card,
    padded && styles.padded,
    elevated && shadows.e2,
    style,
  ];

  if (onPress) {
    return (
      <PressableClean
        style={cardStyle}
        onPress={onPress}
        pressedOpacity={0.92}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </PressableClean>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = createThemedStyles(() => ({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopLeftRadius: radius.arch.topLeft,
    borderTopRightRadius: radius.arch.topRight,
    borderBottomLeftRadius: radius.arch.bottomLeft,
    borderBottomRightRadius: radius.arch.bottomRight,
    overflow: 'hidden',
  },
  padded: {
    padding: spacing.cardPadding,
  },
}));
