import { useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { SmartWalletCard } from '@/components/wallet/SmartWalletCard';
import { useWalletWithOfflineFallback } from '@/hooks/useWalletAccesses';
import { isVenueVisitorAccess } from '@/lib/venue-visitor-pass/from-wallet';
import type { WalletAccess } from '@/types/wallet';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  tickets?: WalletAccess[];
};

/** Accueil visiteur — 1 carte = 1 billet wallet. */
export function VisitorTicketsRail({ tickets: ticketsProp }: Props) {
  useTheme();
  const router = useRouter();
  const wallet = useWalletWithOfflineFallback();
  const refetch = wallet.refetch;

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const tickets = useMemo(() => {
    if (ticketsProp) return ticketsProp;
    return (wallet.data ?? []).filter((a) => isVenueVisitorAccess(a) && a.walletTab !== 'cancelled');
  }, [ticketsProp, wallet.data]);

  if (tickets.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Tes billets</Text>
      <Text style={styles.title}>Accès achetés</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.track}
      >
        {tickets.map((access) => (
          <PressableClean
            key={access.accessId}
            onPress={() => router.push(`/(tabs)/wallet/${access.accessId}` as never)}
            pressedOpacity={0.94}
            style={styles.slide}
          >
            <SmartWalletCard access={access} variant="compact" />
          </PressableClean>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm, marginBottom: spacing.sm },
  eyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  track: { gap: spacing.md, paddingVertical: 4, paddingRight: spacing.md },
  slide: { width: 236 },
}));
