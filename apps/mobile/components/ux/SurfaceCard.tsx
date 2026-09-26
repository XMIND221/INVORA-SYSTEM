import { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { colors, glowShadow, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accent?: string;
  glow?: boolean;
  /** Sans ombre — listes / tuiles type activité Accueil */
  flat?: boolean;
  /** Surface élevée (surfaceElevated + e2) */
  elevated?: boolean;
  /** Filet braise en tête — une seule lueur/signature par zone */
  hairline?: boolean;
};

/** Carte chrome — surface + border. API historique préservée. */
export function SurfaceCard({
  children,
  onPress,
  style,
  accent,
  glow,
  flat,
  elevated,
  hairline,
}: Props) {
  useTheme();
  const cardStyle = [
    styles.card,
    elevated && styles.elevated,
    accent ? { borderColor: `${accent}33` } : null,
    !flat && glow && accent ? glowShadow(accent) : null,
    !flat && !(glow && accent) && elevated ? shadows.e2 : null,
    !flat && !(glow && accent) && !elevated ? shadows.card : null,
    style,
  ];

  const body = (
    <>
      {hairline ? <EmberHairline style={styles.hairline} /> : null}
      {children}
    </>
  );

  if (onPress) {
    return (
      <PressableClean style={cardStyle} onPress={onPress} pressedOpacity={0.92}>
        {body}
      </PressableClean>
    );
  }

  return <View style={cardStyle}>{body}</View>;
}

const styles = createThemedStyles(() => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    overflow: 'hidden',
  },
  elevated: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
  },
  hairline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
}));
