import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { VisitorTicketsRail } from '@/components/visitor/VisitorTicketsRail';
import { useAuth } from '@/contexts/AuthContext';
import { useWalletWithOfflineFallback } from '@/hooks/useWalletAccesses';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { isVenueVisitorAccess } from '@/lib/venue-visitor-pass/from-wallet';
import { colors, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Accueil visiteur — billets d’établissement achetés. Invitations → Mes accès. */
export function VisitorAccueilWorkspace() {
  useTheme();
  const router = useRouter();
  const { profile, user } = useAuth();
  const wallet = useWalletWithOfflineFallback();
  const accesses = wallet.data ?? [];

  const first =
    profile?.full_name?.trim().split(/\s+/)[0] ??
    user?.email?.split('@')[0] ??
    null;

  const [refreshing, setRefreshing] = useState(false);
  const refetchWallet = wallet.refetch;

  useFocusEffect(
    useCallback(() => {
      void refetchWallet();
    }, [refetchWallet]),
  );

  const tickets = useMemo(
    () => accesses.filter((a) => isVenueVisitorAccess(a) && a.walletTab !== 'cancelled'),
    [accesses],
  );
  const hasLive = tickets.length > 0;

  async function onRefresh() {
    setRefreshing(true);
    try {
      await wallet.refetch();
    } finally {
      setRefreshing(false);
    }
  }

  function open(route: string) {
    router.push(route as never);
  }

  return (
    <View style={styles.root}>
      <View style={styles.chrome}>
        <InvoraPageHeader
          size="hero"
          title={first ? `Bonjour, ${first}.` : 'Bonjour.'}
          subtitle={
            hasLive
              ? tickets.length > 1
                ? 'Tes billets. Une carte par type d’accès.'
                : 'Touche le billet pour montrer le QR à la porte.'
              : 'Tes billets achetés. Invitations et accès d’équipe : Profil → Mes accès.'
          }
          monoEyebrow
        />
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || wallet.isRefetching}
            onRefresh={() => void onRefresh()}
            tintColor={colors.gold}
          />
        }
      >
        {hasLive ? (
          <VisitorTicketsRail tickets={tickets} />
        ) : (
          <>
            <EmptyState
              icon="ticket"
              title="Aucun billet"
              description={
                showEstablishmentSurfaces()
                  ? 'Achète un accès dans Explorer. Tes invitations et tes passes d’équipe sont dans Profil → Mes accès.'
                  : 'Tes invitations et tes passes d’équipe sont dans Profil → Mes accès.'
              }
            />
            {showEstablishmentSurfaces() ? (
              <CtaButton
                label="Explorer les lieux"
                variant="braise"
                onPress={() => open('/(tabs)/explorer')}
              />
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1 },
  chrome: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
    gap: spacing.md,
  },
}));
