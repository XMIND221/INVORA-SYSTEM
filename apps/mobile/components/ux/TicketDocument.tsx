import { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { colors, fonts, radius, shadows, spacing, typeScale,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Affiche la perforation (signature document) */
  perforated?: boolean;
};

/**
 * Surface document billet — rayon uniforme card, filet braise, pas d’arche.
 * Aucune donnée métier : composition visuelle uniquement.
 */
export function TicketDocument({ children, style, perforated = true }: Props) {
  const { isDark } = useTheme();
  return (
    <View
      style={[
        styles.card,
        !isDark && styles.cardLight,
        shadows.e2,
        style,
      ]}
    >
      <EmberHairline />
      <View style={styles.body}>{children}</View>
      {perforated ? <TicketPerforation /> : null}
    </View>
  );
}

export function TicketPerforation({ style }: { style?: StyleProp<ViewStyle> }) {
  useTheme();
  return (
    <View style={[styles.perfRow, style]} accessibilityElementsHidden>
      {Array.from({ length: 12 }).map((_, i) => (
        <View key={i} style={styles.perfDot} />
      ))}
    </View>
  );
}

/** Code d’accès officiel — mono, sélectionnable côté écran si besoin. */
export function AccessCode({
  code,
  style,
}: {
  code: string;
  style?: StyleProp<ViewStyle>;
}) {
  useTheme();
  return (
    <View style={[styles.codeWrap, style]}>
      <Text style={styles.code} selectable>
        {code}
      </Text>
    </View>
  );
}

/** Ligne méta billet : lieu · date · heure */
export function TicketMeta({
  text,
  style,
}: {
  text: string;
  style?: StyleProp<TextStyle>;
}) {
  useTheme();
  return (
    <Text style={[styles.meta, style]} numberOfLines={2}>
      {text}
    </Text>
  );
}

export function TicketTitle({
  children,
  style,
}: {
  children: string;
  style?: StyleProp<TextStyle>;
}) {
  useTheme();
  return (
    <Text style={[styles.title, style]} numberOfLines={2}>
      {children}
    </Text>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardLight: {
    backgroundColor: colors.surface,
    borderColor: colors.borderAccent,
  },
  body: {
    padding: spacing.cardPadding,
    gap: spacing.sm,
  },
  perfRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceElevated,
  },
  perfDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.bgBase,
  },
  codeWrap: {
    alignSelf: 'flex-start',
  },
  code: {
    ...(typeScale.accessCode as TextStyle),
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  title: {
    ...(typeScale.ticketTitle as TextStyle),
  },
}));
