import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { ExperienceUniverse } from '@/types/experience-create';

type Props = {
  universe: ExperienceUniverse;
  formatCount: number;
  eventTitle: string;
};

export function SupportsStudioHeader({ universe, formatCount, eventTitle }: Props) {
  useTheme();
  const isInviter = universe === 'inviter';
  const accent = isInviter ? colors.gold : colors.vendreSoft;

  return (
    <LinearGradient
      colors={isInviter ? ['#221c38', '#14141c', '#0a0a0f'] : ['#0f172a', '#111827', '#0a0a0f']}
      style={styles.shell}
    >
      <View style={[styles.glow, { backgroundColor: isInviter ? 'rgba(207,195,250,0.12)' : 'rgba(107,142,255,0.12)' }]} />

      <View style={styles.topRow}>
        <View style={styles.iconWell}>
          <InvoraIcon name="layers" size={18} color={colors.mutedForeground} />
        </View>
        <View style={styles.liveBadge}>
          <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
        </View>
      </View>

      <SectionHeader eyebrow="Studio visuel" title="Supports promotionnels" />
      <Text style={styles.subtitle} numberOfLines={2}>
        {eventTitle} — modèles synchronisés avec votre Mother Card officielle
      </Text>

      <View style={styles.kpiRow}>
        <Kpi label="Formats" value={String(formatCount)} accent={accent} />
        <Kpi label="Aperçu" value="Live" accent={colors.foreground} />
        <Kpi label="Identité" value="Sync" accent={colors.success} />
      </View>

      <Text style={styles.hint}>
        {isInviter
          ? 'Passes, badges équipe et visuels de diffusion — lien public et code secret intégrés.'
          : 'Billets, affiches et QR Achat — billetterie en ligne synchronisée.'}
      </Text>
    </LinearGradient>
  );
}

function Kpi({ label, value, accent }: { label: string; value: string; accent: string }) {
  useTheme();
  return (
    <View style={styles.kpi}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={[styles.kpiValue, { color: accent }]}>{value}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: spacing.md,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: -30,
    right: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.mutedForeground,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  kpi: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  kpiLabel: {
    fontFamily: fonts.sans,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: colors.mutedForeground,
  },
  kpiValue: {
    marginTop: 4,
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
    color: colors.mutedForeground,
    opacity: 0.9,
  },
}));
