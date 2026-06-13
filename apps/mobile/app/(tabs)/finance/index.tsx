import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraSpaces } from '@/hooks/useInvoraSpaces';
import { useUserCapabilities } from '@/hooks/useUserCapabilities';
import { useOrganizerFinanceDashboard } from '@/hooks/useOrganizerFinance';
import { usePartnerFinanceDashboard } from '@/hooks/usePartnerFinance';
import { formatFcfa } from '@/lib/format-fcfa';
import { formatUserError } from '@/lib/user-error';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type NavRow = { icon: keyof typeof Ionicons.glyphMap; label: string; href: string };

export default function FinanceDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const caps = useUserCapabilities();
  const { hasPartnerSpace } = useInvoraSpaces();

  const needsOrganizer = caps.showFinance;
  const needsPartner = caps.showPartnerFinance && hasPartnerSpace;

  const organizerQuery = useOrganizerFinanceDashboard(needsOrganizer ? user?.id : undefined);
  const partnerQuery = usePartnerFinanceDashboard(needsPartner ? user?.id : undefined);

  const isLoading =
    (needsOrganizer && organizerQuery.isLoading) || (needsPartner && partnerQuery.isLoading);
  const isError =
    (needsOrganizer && organizerQuery.isError) || (needsPartner && partnerQuery.isError);
  const error = organizerQuery.error ?? partnerQuery.error;

  const organizerRows: NavRow[] = needsOrganizer
    ? [
        { icon: 'swap-horizontal-outline', label: 'Transactions', href: '/(tabs)/finance/transactions' },
        { icon: 'cash-outline', label: 'Retraits', href: '/(tabs)/finance/retraits' },
      ]
    : [];

  const partnerRows: NavRow[] = needsPartner
    ? [{ icon: 'people-outline', label: 'Programme Partenaire', href: '/(tabs)/finance/partenaire' }]
    : [];

  const navRows = [...organizerRows, ...partnerRows];
  const hasOrganizerData = needsOrganizer && organizerQuery.data;
  const hasPartnerData = needsPartner && partnerQuery.data;
  const showEmpty =
    !isLoading && !isError && !hasOrganizerData && !hasPartnerData && navRows.length === 0;

  return (
    <Screen title="Finance" description="Revenus, commissions et retraits — calculs serveur uniquement.">
      {isLoading ? <LoadingState message="Chargement finance…" skeleton count={2} /> : null}

      {isError ? (
        <ErrorState
          message={formatUserError(error, 'finance')}
          onRetry={() => {
            if (needsOrganizer) void organizerQuery.refetch();
            if (needsPartner) void partnerQuery.refetch();
          }}
        />
      ) : null}

      {!isLoading && !isError && hasOrganizerData ? (
        <FadeInView>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Organisateur</Text>
            <HubStatRow>
              <HubStatPair
                label="Solde disponible"
                value={formatFcfa(organizerQuery.data!.availableFcfa)}
              />
              <HubStatPair
                label="Revenus totaux"
                value={formatFcfa(organizerQuery.data!.revenueFcfa)}
              />
              <HubStatPair
                label="Commissions INVORA"
                value={formatFcfa(organizerQuery.data!.invoraCommissionFcfa)}
              />
              <HubStatPair
                label="Commissions partenaires"
                value={formatFcfa(organizerQuery.data!.partnerCommissionFcfa)}
              />
              <HubStatPair
                label="En attente"
                value={formatFcfa(organizerQuery.data!.pendingFcfa)}
              />
              <HubStatPair
                label="Retraits effectués"
                value={formatFcfa(organizerQuery.data!.withdrawnFcfa)}
              />
            </HubStatRow>
            <Text style={styles.meta}>
              {organizerQuery.data!.settlementCount} opérations · {organizerQuery.data!.vendreCount}{' '}
              ventes · {organizerQuery.data!.inviterCount} INVITER
            </Text>
          </View>
        </FadeInView>
      ) : null}

      {!isLoading && !isError && needsPartner && !hasPartnerData ? (
        <FadeInView delay={80}>
          <EmptyState
            icon="people-outline"
            title="Programme Partenaire"
            description="Faites une demande pour activer votre espace commissions."
            actionLabel="Faire une demande"
            onAction={() => router.push('/public/partner' as never)}
          />
        </FadeInView>
      ) : null}

      {!isLoading && !isError && hasPartnerData ? (
        <FadeInView delay={80}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Programme Partenaire</Text>
            <HubStatRow>
              <HubStatPair label="Solde" value={formatFcfa(partnerQuery.data!.availableFcfa)} />
              <HubStatPair
                label="Commissions"
                value={formatFcfa(partnerQuery.data!.totalCommissionsFcfa)}
              />
              <HubStatPair label="Conversions" value={String(partnerQuery.data!.conversions)} />
              <HubStatPair label="Campagnes" value={String(partnerQuery.data!.campaignsCount)} />
            </HubStatRow>
          </View>
        </FadeInView>
      ) : null}

      {showEmpty ? (
        <EmptyState
          icon="card-outline"
          title="Aucune donnée financière"
          description="Créez une expérience ou rejoignez le programme partenaire pour voir vos revenus."
        />
      ) : null}

      {!isLoading && !isError
        ? navRows.map((row, i) => (
            <FadeInView key={row.href} delay={120 + i * 40}>
              <PressableClean
                style={styles.navRow}
                onPress={() => router.push(row.href as never)}
                pressedOpacity={0.9}
              >
                <Ionicons name={row.icon} size={18} color={colors.foreground} />
                <Text style={styles.navLabel}>{row.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
              </PressableClean>
            </FadeInView>
          ))
        : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.md },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  meta: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  navLabel: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 15, color: colors.foreground },
});
