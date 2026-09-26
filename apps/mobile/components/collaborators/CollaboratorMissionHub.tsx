import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  collaboratorRoleLabel,
  type CollaboratorRoleId,
  type HubModuleId,
} from '@/lib/invora-role-taxonomy';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const MODULE_LABELS: Record<string, string> = {
  'mes-acces': 'Mes accès',
  invitations: 'Invitations',
  invites: 'Invités',
  'pass-digitaux': 'Distribution',
  billets: 'Billets',
  wallet: 'Ventes',
  studio: 'Communication',
  supports: 'Supports',
  'scanner-share': 'Scanner Jour J',
  equipe: 'Équipe terrain',
  statistiques: 'Statistiques',
  activite: 'Activité',
};

type Props = {
  eventId: string;
  eventTitle: string;
  roleId: CollaboratorRoleId;
  hubModules: string[];
};

export function CollaboratorMissionHub({ eventId, eventTitle, roleId, hubModules }: Props) {
  useTheme();
  const router = useRouter();

  function openModule(module: HubModuleId) {
    hapticLight();
    const href =
      module === 'overview'
        ? `/(tabs)/evenements/${eventId}`
        : `/(tabs)/evenements/${eventId}/${module}`;
    router.push(href as never);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <InvoraIcon name="briefcase" size={32} color={colors.gold} />
        <Text style={styles.title}>{eventTitle}</Text>
        <Text style={styles.role}>{collaboratorRoleLabel(roleId)}</Text>
        <Text style={styles.hint}>Votre espace back-office — accès limité à votre mission.</Text>
      </View>

      <Text style={styles.sectionLabel}>Vos modules</Text>
      <View style={styles.grid}>
        {hubModules.map((mod) => (
          <PressableClean
            key={mod}
            style={styles.tile}
            onPress={() => openModule(mod as HubModuleId)}
            pressedOpacity={0.92}
          >
            <Text style={styles.tileLabel}>{MODULE_LABELS[mod] ?? mod}</Text>
            <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
          </PressableClean>
        ))}
      </View>

      <CtaButton
        label="Ouvrir le hub événement"
        variant="secondary"
        onPress={() => router.push(`/(tabs)/evenements/${eventId}` as never)}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.lg },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground, textAlign: 'center' },
  role: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.gold },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 18,
  },
  sectionLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  grid: { gap: spacing.sm },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  tileLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
}));
