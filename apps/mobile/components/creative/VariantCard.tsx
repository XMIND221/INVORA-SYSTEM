import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { CreativeVariant } from '@/types/creative';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PALETTE_FALLBACK = ['#1A1A1A', '#C9A962', '#0F172A', '#E11D48', '#6366F1'];

function paletteFromIdentity(identity: Record<string, unknown>, index: number): [string, string] {
  const palette = identity.palette as Record<string, string> | undefined;
  const primary = palette?.primary ?? palette?.accent ?? PALETTE_FALLBACK[index % 5];
  const accent = palette?.accent ?? '#FFFFFF';
  return [primary, accent];
}

type Props = {
  variant: CreativeVariant;
  selected: boolean;
  onSelect: () => void;
  loading?: boolean;
};

export function VariantCard({ variant, selected, onSelect, loading }: Props) {
  useTheme();
  const [bg, accent] = paletteFromIdentity(variant.identity, variant.index - 1);

  return (
    <PressableClean
      style={[styles.card, selected && styles.cardSelected, loading && styles.cardBusy]}
      onPress={onSelect}
      disabled={loading}
      pressedOpacity={0.9}
    >
      <LinearGradient
        colors={[bg, `${bg}CC`]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.swatch}
      >
        <View style={[styles.accentDot, { backgroundColor: accent }]} />
      </LinearGradient>
      <View style={styles.body}>
        <Text style={styles.index}>Variante {variant.index}</Text>
        <Text style={styles.label}>{variant.label}</Text>
        {selected ? <Text style={styles.badge}>Sélectionnée</Text> : null}
      </View>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardSelected: { borderColor: colors.foreground, borderWidth: 2 },
  cardBusy: { opacity: 0.6 },
  swatch: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    padding: 6,
  },
  accentDot: { width: 14, height: 14, borderRadius: 7 },
  body: { flex: 1 },
  index: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  label: { marginTop: 2, fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  badge: {
    marginTop: 4,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.foreground,
    letterSpacing: 0.5,
  },
}));
