import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import type { InvoraExperienceId } from '@/lib/preferred-invora-space';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const OPTIONS: Array<{ id: InvoraExperienceId; title: string; hint: string }> = [
  {
    id: 'organisateur',
    title: 'Organisateur',
    hint: 'Créer · inviter · scanner · piloter',
  },
  {
    id: 'visiteur',
    title: 'Visiteur',
    hint: 'Découvrir · billetterie · Pass INVORA',
  },
];

type Props = {
  compact?: boolean;
  onSelect?: (id: InvoraExperienceId) => void;
};

/**
 * Sélecteur d'espace — bascule instantanée, même compte.
 */
export function InvoraSpaceSwitcher({ compact = false, onSelect }: Props) {
  useTheme();
  const { experience, setExperience } = useInvoraExperience();

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <InvoraBrandMark variant="lockup" height={compact ? 32 : 40} luminous chroma style={styles.brandMark} />
      <Text style={styles.eyebrow}>Mode actuel</Text>
      <View style={styles.list}>
        {OPTIONS.map((opt) => {
          const active = experience === opt.id;
          return (
            <PressableClean
              key={opt.id}
              style={[styles.row, active && styles.rowActive]}
              onPress={() => {
                void setExperience(opt.id);
                onSelect?.(opt.id);
              }}
              pressedOpacity={0.9}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active ? <View style={styles.radioDot} /> : null}
              </View>
              <View style={styles.copy}>
                <Text style={[styles.title, active && styles.titleActive]}>{opt.title}</Text>
                {!compact ? <Text style={styles.hint}>{opt.hint}</Text> : null}
              </View>
            </PressableClean>
          );
        })}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${colors.gold}55`,
    backgroundColor: colors.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardCompact: {
    padding: spacing.sm,
  },
  brandMark: {
    alignSelf: 'flex-start',
    marginBottom: 2,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  rowActive: {
    borderColor: `${colors.gold}66`,
    backgroundColor: `${colors.gold}12`,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.mutedForeground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: colors.gold,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.gold,
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  titleActive: {
    color: colors.gold,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
