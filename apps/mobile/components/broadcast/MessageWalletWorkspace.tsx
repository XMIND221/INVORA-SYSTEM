import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { PaytechCheckoutSheet } from '@/components/invora/PaytechCheckoutSheet';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { PressableClean } from '@/components/PressableClean';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatFcfa } from '@/lib/invora-credits';
import { isPaytechConfigured } from '@/lib/paytech-env';
import {
  getMyMessageWallet,
  getPaymentStatus,
  initiateMessagePackPurchase,
  type MessagePack,
  type MessageWalletEntry,
} from '@/services/message-wallet.service';

const REASON_LABEL: Record<MessageWalletEntry['reason'], string> = {
  purchase: 'Achat de pack',
  broadcast: 'Envoi aux invités',
  refund_undelivered: 'Message non délivré (recrédité)',
  admin_adjust: 'Ajustement INVORA',
};

export function useMessageWallet() {
  return useQuery({ queryKey: ['message-wallet'], queryFn: getMyMessageWallet, staleTime: 15_000 });
}

/** Portefeuille « Messages WhatsApp » : solde, packs, historique. Séparé des crédits d'accès. */
export function MessageWalletScreen() {
  useTheme();
  const qc = useQueryClient();
  const wallet = useMessageWallet();
  const [busyPack, setBusyPack] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const txRef = useRef<string | null>(null);

  async function buy(pack: MessagePack) {
    if (!isPaytechConfigured()) {
      Alert.alert('Paiement indisponible', 'Le paiement n’est pas configuré sur cette app.');
      return;
    }
    setBusyPack(pack.code);
    try {
      const session = await initiateMessagePackPurchase(pack.code);
      if (!session.checkoutUrl) throw new Error('La page de paiement est indisponible.');
      txRef.current = session.paymentTransactionId;
      setCheckoutUrl(session.checkoutUrl);
    } catch (error) {
      Alert.alert('Paiement', error instanceof Error ? error.message : 'Paiement impossible.');
    } finally {
      setBusyPack(null);
    }
  }

  async function onCheckoutClose() {
    const tx = txRef.current;
    setCheckoutUrl(null);
    if (!tx) return;
    for (let i = 0; i < 12; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      try {
        const status = await getPaymentStatus(tx);
        if (status === 'completed') {
          txRef.current = null;
          await qc.invalidateQueries({ queryKey: ['message-wallet'] });
          Alert.alert('Paiement confirmé', 'Vos messages ont été ajoutés à votre solde.');
          return;
        }
        if (status === 'cancelled' || status === 'failed') {
          txRef.current = null;
          Alert.alert('Paiement non finalisé', 'Le paiement a été annulé ou a échoué.');
          return;
        }
      } catch {
        /* on réessaie */
      }
    }
    Alert.alert('Confirmation en cours', 'Le solde se mettra à jour dès la confirmation du paiement.');
  }

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/compte" title="Messages WhatsApp" />}>
      {wallet.isLoading ? (
        <LoadingState variant="hub" />
      ) : wallet.error || !wallet.data ? (
        <ErrorState
          message={wallet.error instanceof Error ? wallet.error.message : 'Impossible de charger le solde.'}
          onRetry={() => void wallet.refetch()}
        />
      ) : (
        <View style={styles.body}>
          <SurfaceCard elevated>
            <Text style={styles.label}>Solde</Text>
            <Text style={styles.balance}>{wallet.data.balance.toLocaleString('fr-FR')} messages</Text>
            <Text style={styles.hint}>
              1 message = 1 invité prévenu une fois sur WhatsApp. Le solde sert pour tous vos événements et
              n’expire jamais. Un message non délivré vous est recrédité.
            </Text>
          </SurfaceCard>

          <Text style={styles.section}>Acheter un pack</Text>
          <View style={styles.grid}>
            {wallet.data.packs.map((pack) => (
              <PressableClean
                key={pack.code}
                style={styles.pack}
                onPress={() => void buy(pack)}
                disabled={busyPack !== null}
                pressedOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel={`Acheter ${String(pack.messages)} messages pour ${formatFcfa(pack.amountFcfa)}`}
              >
                <Text style={styles.packCount}>{pack.messages.toLocaleString('fr-FR')}</Text>
                <Text style={styles.packUnit}>messages</Text>
                <Text style={styles.packPrice}>
                  {busyPack === pack.code ? '…' : formatFcfa(pack.amountFcfa)}
                </Text>
                <Text style={styles.packPer}>{String(Math.round(pack.amountFcfa / pack.messages))} F / message</Text>
              </PressableClean>
            ))}
          </View>

          {wallet.data.history.length > 0 ? (
            <>
              <Text style={styles.section}>Historique</Text>
              {wallet.data.history.map((h) => (
                <View key={h.id} style={styles.row}>
                  <View style={styles.rowMain}>
                    <Text style={styles.rowTitle}>{REASON_LABEL[h.reason]}</Text>
                    <Text style={styles.rowMeta} numberOfLines={1}>
                      {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(h.at))}
                      {h.note ? ` · ${h.note}` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.delta, h.delta < 0 && styles.deltaNeg]}>
                    {h.delta > 0 ? '+' : ''}
                    {h.delta.toLocaleString('fr-FR')}
                  </Text>
                </View>
              ))}
            </>
          ) : null}
        </View>
      )}
      <PaytechCheckoutSheet url={checkoutUrl} onClose={() => void onCheckoutClose()} />
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  body: { paddingHorizontal: spacing.screenGutter, paddingTop: spacing.md, paddingBottom: 48, gap: spacing.md },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  balance: { marginTop: 4, fontFamily: fonts.displaySemiBold, fontSize: 28, color: colors.textPrimary },
  hint: { marginTop: 6, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  section: { marginTop: spacing.sm, fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pack: {
    width: '47%',
    flexGrow: 1,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  packCount: { fontFamily: fonts.displaySemiBold, fontSize: 22, color: colors.textPrimary },
  packUnit: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  packPrice: { marginTop: 8, fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentText },
  packPer: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowMain: { flex: 1 },
  rowTitle: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },
  rowMeta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  delta: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  deltaNeg: { color: colors.textSecondary },
}));
