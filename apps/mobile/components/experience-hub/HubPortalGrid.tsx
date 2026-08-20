import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { MOTHER_CARD_HUB_SECTIONS, type MotherCardUniverse } from '@/lib/mother-card';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type PortalItem = {
  id: string;
  label: string;
  route: string;
  hint: string;
  value?: string;
};

const PORTAL_HINTS: Record<string, string> = {
  invitations: 'Accès & distributions',
  billets: 'Types & ventes',
  participants: 'Rôles & effectifs',
  badges: 'Staff & zones',
  passes: 'QR & wallet',
  equipe: 'Missions & présence',
  'scanner-share': 'Partage terrain',
  wallet: 'Revenus événement',
  studio: 'Mother Card · communication',
  supports: 'Cartes · billets · badges',
  partenaires: 'Commissions',
  statistiques: 'KPI détaillés',
  parametres: 'Mother Card',
};

export function HubPortalGrid({
  eventId,
  universe,
  stats,
}: {
  eventId: string;
  universe: MotherCardUniverse;
  stats?: Record<string, string>;
}) {
  useTheme();
  const router = useRouter();

  const items: PortalItem[] = MOTHER_CARD_HUB_SECTIONS.filter((s) => {
    if (s.id === 'apercu') return false;
    if (universe === 'inviter' && s.id === 'billets') return false;
    if (universe === 'vendre' && s.id === 'invitations') return false;
    return 'route' in s && !!s.route;
  }).map((s) => ({
    id: s.id,
    label: s.label,
    route: (s as { route: string }).route,
    hint: PORTAL_HINTS[s.id] ?? 'Module',
    value: stats?.[s.id],
  }));

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <PressableClean
          key={item.id}
          style={styles.card}
          onPress={() => {
            hapticLight();
            router.push(`/(tabs)/evenements/${eventId}/${item.route}` as never);
          }}
        >
          <Text style={styles.label}>{item.label}</Text>
          {item.value ? <Text style={styles.value}>{item.value}</Text> : null}
          <Text style={styles.hint}>{item.hint}</Text>
        </PressableClean>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 88,
  },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  value: { marginTop: 4, fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  hint: { marginTop: 6, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
