import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganizerFinanceDashboard } from '@/hooks/useOrganizerFinance';
import { formatFcfa } from '@/lib/format-fcfa';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Mes revenus — organisateur */
export function WalletOrganizerFinance() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const dashboard = useOrganizerFinanceDashboard(user?.id);

  if (dashboard.isLoading) return null;

  const available = dashboard.data?.availableFcfa ?? 0;
  const revenue = dashboard.data?.revenueFcfa ?? 0;

  if (available === 0 && revenue === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.section}>Revenus · vos Mother Cards</Text>
      <View style={styles.card}>
        <Text style={styles.amount}>{formatFcfa(available)}</Text>
        <Text style={styles.meta}>Disponible</Text>
        {revenue > 0 ? (
          <Text style={styles.cumulative}>{formatFcfa(revenue)} cumulés</Text>
        ) : null}
        <View style={styles.links}>
          <PressableClean
            style={styles.link}
            onPress={() => router.push('/(tabs)/finance/transactions')}
          >
            <Text style={styles.linkTxt}>Mes transactions</Text>
          </PressableClean>
          <PressableClean
            style={styles.link}
            onPress={() => router.push('/(tabs)/finance/retraits')}
          >
            <Text style={styles.linkTxt}>Mes retraits</Text>
          </PressableClean>
        </View>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  section: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  amount: { fontFamily: fonts.serif, fontSize: 28, color: colors.foreground },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  cumulative: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  links: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  link: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  linkTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
}));
