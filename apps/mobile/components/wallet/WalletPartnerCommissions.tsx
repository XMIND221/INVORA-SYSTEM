import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PartnerSharePanel } from '@/components/partner/PartnerSharePanel';
import { PressableClean } from '@/components/PressableClean';
import { useAuth } from '@/contexts/AuthContext';
import { usePartnerFinanceDashboard } from '@/hooks/usePartnerFinance';
import { formatFcfa } from '@/lib/format-fcfa';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Mes commissions — partenaire */
export function WalletPartnerCommissions() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const dashboard = usePartnerFinanceDashboard(user?.id);

  if (dashboard.isLoading || !dashboard.data?.partnerCode) return null;

  const available = dashboard.data.availableFcfa ?? 0;

  return (
    <View style={styles.wrap}>
      <PartnerSharePanel
        partnerCode={dashboard.data.partnerCode}
        campaigns={dashboard.data.campaigns}
        clicks={dashboard.data.clicks}
        conversions={dashboard.data.conversions}
      />
      {available > 0 ? (
        <>
          <Text style={styles.section}>Mes commissions</Text>
          <PressableClean
            style={styles.card}
            onPress={() => router.push('/(tabs)/finance/partenaire')}
            pressedOpacity={0.94}
          >
            <Text style={styles.amount}>{formatFcfa(available)}</Text>
            <Text style={styles.meta}>Disponible · voir le détail</Text>
          </PressableClean>
        </>
      ) : null}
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
    minHeight: 56,
  },
  amount: { fontFamily: fonts.serif, fontSize: 28, color: colors.foreground },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
}));
