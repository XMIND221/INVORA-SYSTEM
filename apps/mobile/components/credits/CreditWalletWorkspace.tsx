import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { CreditPricingGuide } from '@/components/credits/CreditPricingGuide';
import { CreditWalletHero } from '@/components/credits/CreditWalletHero';
import { CreditPurchasePanel } from '@/components/invora/CreditPurchasePanel';
import { PaytechTestModeBanner } from '@/components/credits/PaytechTestModeBanner';
import { TestCreditRechargePanel } from '@/components/credits/TestCreditRechargePanel';
import { colors, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';

type Props = {
  onRefresh?: () => void;
  refreshing?: boolean;
};

export function CreditWalletWorkspace({ onRefresh, refreshing = false }: Props) {
  useTheme();
  const { balance, isLoading, refetch } = useInvoraCredits();
  const scrollRef = useRef<ScrollView>(null);
  const pricingYRef = useRef(0);
  const pendingScrollRef = useRef(false);
  const [showPricingGuide, setShowPricingGuide] = useState(false);
  const [activeQuantity, setActiveQuantity] = useState(0);

  const scrollToPricing = useCallback(() => {
    const y = Math.max(0, pricingYRef.current - 12);
    scrollRef.current?.scrollTo({ y, animated: true });
  }, []);

  const openPricingGuide = useCallback(() => {
    if (showPricingGuide && pricingYRef.current > 0) {
      scrollToPricing();
      return;
    }
    pendingScrollRef.current = true;
    setShowPricingGuide(true);
  }, [showPricingGuide, scrollToPricing]);

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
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
      {/* Un seul wrapper : onLayout.y de la grille = offset scroll exact */}
      <View style={styles.content} collapsable={false}>
        <PaytechTestModeBanner />
        <CreditWalletHero balance={balance} loading={isLoading} />
        <TestCreditRechargePanel
          enabled={balance.canClaimTestCredits === true}
          onGranted={() => {
            void refetch();
            onRefresh?.();
          }}
        />
        <View style={styles.rule} />
        <CreditPurchasePanel
          onPurchaseComplete={refetch}
          onComposerQuantityChange={setActiveQuantity}
          onPressPricingGuide={openPricingGuide}
        />

        {showPricingGuide ? (
          <View
            collapsable={false}
            style={styles.pricingAnchor}
            onLayout={(e) => {
              pricingYRef.current = e.nativeEvent.layout.y;
              if (pendingScrollRef.current) {
                pendingScrollRef.current = false;
                // Double frame : le ScrollView doit connaître la nouvelle hauteur.
                requestAnimationFrame(() => {
                  requestAnimationFrame(() => scrollToPricing());
                });
              }
            }}
          >
            <View style={styles.rule} />
            <CreditPricingGuide activeQuantity={activeQuantity} />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  scroll: {
    flex: 1,
  },
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.sm,
    paddingBottom: 64,
  },
  content: {
    gap: spacing.lg,
  },
  rule: {
    height: 1,
    backgroundColor: colors.borderStrong,
  },
  pricingAnchor: {
    gap: spacing.lg,
  },
}));
