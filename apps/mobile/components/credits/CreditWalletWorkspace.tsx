import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { CreditWalletHero } from '@/components/credits/CreditWalletHero';
import { CreditPurchasePanel } from '@/components/invora/CreditPurchasePanel';
import { PaytechTestModeBanner } from '@/components/credits/PaytechTestModeBanner';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { spacing } from '@/constants/theme';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';

type Props = {
  onRefresh?: () => void;
  refreshing?: boolean;
};

export function CreditWalletWorkspace({ onRefresh, refreshing = false }: Props) {
  const { balance, isLoading, refetch } = useInvoraCredits();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              refetch();
              onRefresh();
            }}
          />
        ) : undefined
      }
    >
      <InvoraPageHeader
        showBrand={false}
        eyebrow="Crédits"
        title="Mon portefeuille"
        subtitle="Rechargez vos crédits INVORA via PayTech — Wave, Orange Money ou carte bancaire."
        monoEyebrow
      />

      <PaytechTestModeBanner />

      <CreditWalletHero balance={balance} loading={isLoading} />

      <CreditPurchasePanel onPurchaseComplete={refetch} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    gap: spacing.md,
    paddingBottom: 32,
  },
});
