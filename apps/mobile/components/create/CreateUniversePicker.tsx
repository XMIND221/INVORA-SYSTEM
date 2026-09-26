import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { ExperienceUniverse } from '@/types/experience-create';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

const OPTIONS: {
  id: ExperienceUniverse;
  title: string;
  subtitle: string;
  detail: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  gradient: readonly [string, string];
}[] = [
  {
    id: 'inviter',
    title: 'INVITER',
    subtitle: 'Gérer une liste d\'invités',
    detail: 'Accès privés, invitations, rôles et contrôle des entrées — pas de billetterie publique.',
    icon: 'mail-outline',
    accent: colors.gold,
    gradient: gradients.inviter,
  },
  {
    id: 'vendre',
    title: 'VENDRE',
    subtitle: 'Vendre des accès',
    detail: 'Billets, prix, stock et revenus — billetterie ouverte au public.',
    icon: 'ticket-outline',
    accent: colors.accent,
    gradient: gradients.vendre,
  },
];

export function CreateUniversePicker({
  value,
  onChange,
}: {
  value?: ExperienceUniverse;
  onChange: (universe: ExperienceUniverse) => void;
}) {
  return (
    <View style={styles.wrap}>
      {OPTIONS.filter((opt) => opt.id !== 'vendre').map((opt) => {
        const selected = value === opt.id;
        return (
          <PressableClean
            key={opt.id}
            style={[styles.card, selected && styles.cardSelected]}
            onPress={() => onChange(opt.id)}
            pressedOpacity={0.94}
          >
            <LinearGradient colors={[...opt.gradient]} style={StyleSheet.absoluteFill} />
            <View style={styles.cardInner}>
              <View style={[styles.iconWrap, { borderColor: `${opt.accent}66` }]}>
                <Ionicons name={opt.icon} size={22} color={opt.accent} />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.title}>{opt.title}</Text>
                <Text style={styles.subtitle}>{opt.subtitle}</Text>
                <Text style={styles.detail}>{opt.detail}</Text>
              </View>
              {selected ? (
                <View style={[styles.check, { backgroundColor: opt.accent }]}>
                  <Ionicons name="checkmark" size={14} color={colors.primaryForeground} />
                </View>
              ) : null}
            </View>
          </PressableClean>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    minHeight: 132,
  },
  cardSelected: {
    borderColor: colors.foreground,
    borderWidth: 2,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: { flex: 1, minWidth: 0 },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    letterSpacing: 1.2,
    color: colors.foreground,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.foreground,
  },
  detail: {
    marginTop: 6,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.mutedForeground,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
