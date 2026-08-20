import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { colors, fonts, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Motif eyebrow / overline INVORA.
 * Défaut : typography.eyebrow (compat Accueil).
 * `mono` active l’overline Braise (IBM Plex Mono).
 */
export function SectionEyebrow({
  children,
  style,
  mono = false,
  ...rest
}: TextProps & { children: string; style?: TextStyle; mono?: boolean }) {
  useTheme();
  return (
    <Text {...rest} style={[mono ? styles.mono : styles.eyebrow, style]}>
      {children}
    </Text>
  );
}

const styles = createThemedStyles(() => ({
  eyebrow: {
    ...typography.eyebrow,
  },
  mono: {
    ...typography.overline,
    color: colors.accentText,
    fontFamily: fonts.monoSemiBold,
  },
}));
