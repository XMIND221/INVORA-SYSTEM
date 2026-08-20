import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { GlassPanel } from '@/components/ux/GlassPanel';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatFcfa, formatPaymentMethodLabel, formatCredits, pricePerCreditForQuantity } from '@/lib/invora-credits';
import { inviterCliffHint, inviterNextTierHint } from '@/lib/inviter-pricing-hints';
import { isPaytechTestMode } from '@/lib/paytech-env';
import {
  useCreditPacks,
  useCreditPurchaseHistory,
  useCreditTransactions,
  useInvalidateCredits,
  type CreditPack,
} from '@/hooks/useInvoraCredits';
import { getCreditPurchaseStatus, initiateCreditPurchase } from '@/services/credit-purchase.service';

type Props = {
  onPurchaseComplete?: () => void;
  /** Accueil : packs uniquement, sans historique. */
  compact?: boolean;
};

type ActivityTab = 'purchases' | 'ledger';

function statusLabel(status: string): string {
  switch (status) {
    case 'completed':
      return 'Payé';
    case 'pending':
      return 'En attente';
    case 'processing':
      return 'En cours';
    case 'cancelled':
      return 'Annulé';
    case 'failed':
      return 'Échoué';
    default:
      return status;
  }
}

function txTypeLabel(txType: string): string {
  switch (txType) {
    case 'purchase':
      return 'Achat';
    case 'consumption':
      return 'Consommation';
    case 'adjustment':
      return 'Ajustement';
    case 'refund':
      return 'Remboursement';
    default:
      return txType;
  }
}

function findBestPackId(packs: CreditPack[]): string | null {
  if (packs.length === 0) return null;
  let best = packs[0];
  let bestUnit = pricePerCreditForQuantity(best.credits);
  for (const pack of packs) {
    const unit = pricePerCreditForQuantity(pack.credits);
    if (unit < bestUnit) {
      best = pack;
      bestUnit = unit;
    }
  }
  return best.id;
}

function PackRow({
  pack,
  busy,
  featured,
  onBuy,
}: {
  pack: CreditPack;
  busy: boolean;
  featured?: boolean;
  onBuy: (pack: CreditPack) => void;
}) {
  const unitPrice = pricePerCreditForQuantity(pack.credits);
  const cliff = inviterCliffHint(pack.credits);
  const nextTier = inviterNextTierHint(pack.credits);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        featured && styles.rowFeatured,
        pressed && styles.rowPressed,
        busy && styles.rowBusy,
      ]}
      onPress={() => onBuy(pack)}
      disabled={busy}
    >
      <View style={[styles.creditsCol, featured && styles.creditsColFeatured]}>
        <Text style={styles.creditsNum}>{formatCredits(pack.credits)}</Text>
        <Text style={styles.creditsUnit}>cr</Text>
      </View>

      <View style={styles.rowBody}>
        <View style={styles.priceLine}>
          <Text style={styles.rowPrice}>{formatFcfa(pack.priceFcfa)}</Text>
          {featured ? (
            <View style={styles.bestBadge}>
              <Text style={styles.bestBadgeText}>Best</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.rowMeta} numberOfLines={2}>
          {formatFcfa(unitPrice)} / crédit · grille officielle
          {cliff ? `\n${cliff}` : nextTier ? `\n${nextTier}` : ''}
        </Text>
      </View>

      <View style={styles.rowAction}>
        {busy ? (
          <ActivityIndicator size="small" color={colors.accent} />
        ) : (
          <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
        )}
      </View>
    </Pressable>
  );
}

function ActivityTabs({
  tab,
  onChange,
}: {
  tab: ActivityTab;
  onChange: (tab: ActivityTab) => void;
}) {
  return (
    <View style={styles.tabs}>
      {(
        [
          ['purchases', 'Achats'],
          ['ledger', 'Mouvements'],
        ] as const
      ).map(([id, label]) => (
        <Pressable
          key={id}
          onPress={() => onChange(id)}
          style={[styles.tabBtn, tab === id && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === id && styles.tabTextActive]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function PackList({
  packs,
  packsLoading,
  bestPackId,
  busyPackId,
  pollingId,
  onBuy,
}: {
  packs: CreditPack[];
  packsLoading: boolean;
  bestPackId: string | null;
  busyPackId: string | null;
  pollingId: string | null;
  onBuy: (pack: CreditPack) => void;
}) {
  if (packsLoading) {
    return <ActivityIndicator color={colors.accent2} style={styles.loader} />;
  }
  if (packs.length === 0) {
    return <Text style={styles.empty}>Offres indisponibles. Réessayez plus tard.</Text>;
  }

  return (
    <View style={styles.packList}>
      {packs.map((pack) => (
        <PackRow
          key={pack.id}
          pack={pack}
          featured={pack.id === bestPackId}
          busy={busyPackId === pack.id || pollingId != null}
          onBuy={onBuy}
        />
      ))}
    </View>
  );
}

export function CreditPurchasePanel({ onPurchaseComplete, compact = false }: Props) {
  useTheme();
  const { data: packs = [], isLoading: packsLoading } = useCreditPacks();
  const { data: history = [], isLoading: historyLoading } = useCreditPurchaseHistory(10);
  const { data: ledger = [], isLoading: ledgerLoading } = useCreditTransactions(10);
  const invalidate = useInvalidateCredits();
  const [busyPackId, setBusyPackId] = useState<string | null>(null);
  const [pollingId, setPollingId] = useState<string | null>(null);
  const [activityTab, setActivityTab] = useState<ActivityTab>('purchases');
  const bestPackId = useMemo(() => findBestPackId(packs), [packs]);

  async function pollUntilSettled(paymentTransactionId: string) {
    setPollingId(paymentTransactionId);
    try {
      for (let i = 0; i < 12; i++) {
        await new Promise((r) => setTimeout(r, 2500));
        const status = await getCreditPurchaseStatus(paymentTransactionId);
        if (status.status === 'completed') {
          invalidate();
          onPurchaseComplete?.();
          Alert.alert('Paiement confirmé', `${status.credits} crédits ont été ajoutés à votre solde.`);
          return;
        }
        if (status.status === 'cancelled' || status.status === 'failed') {
          invalidate();
          Alert.alert('Paiement non finalisé', 'Le paiement a été annulé ou a échoué.');
          return;
        }
      }
      invalidate();
      Alert.alert(
        'Confirmation en cours',
        'Votre paiement est en traitement. Le solde sera mis à jour sous peu.',
      );
    } finally {
      setPollingId(null);
    }
  }

  async function handleBuy(pack: CreditPack) {
    setBusyPackId(pack.id);
    try {
      const session = await initiateCreditPurchase(pack.id);
      const canOpen = await Linking.canOpenURL(session.checkoutUrl);
      if (!canOpen) {
        throw new Error('Impossible d’ouvrir la page de paiement PayTech.');
      }
      await Linking.openURL(session.checkoutUrl);
      void pollUntilSettled(session.paymentTransactionId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Achat impossible';
      Alert.alert('Erreur', message);
    } finally {
      setBusyPackId(null);
    }
  }

  const packBlock = (
    <PackList
      packs={packs}
      packsLoading={packsLoading}
      bestPackId={bestPackId}
      busyPackId={busyPackId}
      pollingId={pollingId}
      onBuy={handleBuy}
    />
  );

  return (
    <View style={styles.wrap}>
      {compact ? (
        <View style={styles.compactBlock}>
          <Text style={styles.compactHint}>
            1 crédit = 1 accès · grille officielle
            {isPaytechTestMode() ? ' · PayTech test' : ''}
          </Text>
          {packBlock}
        </View>
      ) : (
        <GlassPanel>
          <Text style={styles.eyebrow}>Recharger</Text>
          <Text style={styles.hint}>1 crédit = 1 accès · ajoutés après confirmation PayTech</Text>
          {packBlock}
        </GlassPanel>
      )}

      {compact ? null : (
        <GlassPanel style={styles.section}>
          <View style={styles.activityHeader}>
            <Text style={styles.eyebrow}>Activité</Text>
            <ActivityTabs tab={activityTab} onChange={setActivityTab} />
          </View>

          {activityTab === 'purchases' ? (
            historyLoading ? (
              <ActivityIndicator color={colors.accent2} style={styles.loader} />
            ) : history.length === 0 ? (
              <Text style={styles.empty}>Aucun achat pour le moment.</Text>
            ) : (
              history.map((row) => (
                <View key={row.id} style={styles.historyRow}>
                  <View style={styles.historyMain}>
                    <Text style={styles.historyTitle}>
                      {row.packLabel ?? `${row.credits} crédits`}
                    </Text>
                    <Text style={styles.historyMeta}>Réf. {row.refCommand}</Text>
                    <Text style={styles.historyMeta}>
                      {new Date(row.paidAt ?? row.createdAt).toLocaleString('fr-FR')} ·{' '}
                      {formatFcfa(row.amountFcfa)} · {row.credits} crédits
                    </Text>
                    <Text style={styles.historyMeta}>
                      {formatPaymentMethodLabel(row.paymentMethod)}
                    </Text>
                  </View>
                  <Text style={styles.historyStatus}>{statusLabel(row.status)}</Text>
                </View>
              ))
            )
          ) : ledgerLoading ? (
            <ActivityIndicator color={colors.accent2} style={styles.loader} />
          ) : ledger.length === 0 ? (
            <Text style={styles.empty}>Aucun mouvement crédit.</Text>
          ) : (
            ledger.map((row) => (
              <View key={row.id} style={styles.historyRow}>
                <View style={styles.historyMain}>
                  <Text style={styles.historyTitle}>
                    {row.credits > 0 ? `+${formatCredits(row.credits)}` : formatCredits(row.credits)} crédits
                  </Text>
                  <Text style={styles.historyMeta}>
                    {txTypeLabel(row.txType)} · {new Date(row.createdAt).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                <Text style={styles.historyMeta}>Solde {row.balanceAfter}</Text>
              </View>
            ))
          )}

          <CtaButton
            label="Actualiser"
            variant="secondary"
            onPress={() => invalidate()}
            style={styles.refreshBtn}
          />
        </GlassPanel>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  section: { marginTop: 0 },
  compactBlock: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 10,
    gap: 6,
  },
  compactHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: 4,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    marginBottom: 10,
  },
  packList: { gap: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.02)',
    minHeight: 56,
  },
  rowFeatured: {
    borderColor: 'rgba(232,197,71,0.35)',
    backgroundColor: 'rgba(232,197,71,0.06)',
  },
  rowPressed: { opacity: 0.88 },
  rowBusy: { opacity: 0.7 },
  creditsCol: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditsColFeatured: {},
  creditsNum: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    lineHeight: 20,
    color: colors.accent2,
  },
  creditsUnit: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginTop: -2,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  rowPrice: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  bestBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(232,197,71,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(232,197,71,0.3)',
  },
  bestBadgeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 8,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.accent2Text,
  },
  rowMeta: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  rowAction: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loader: { marginVertical: 12 },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    paddingVertical: 8,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 8,
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 2,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  tabBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  tabText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  tabTextActive: {
    fontFamily: fonts.sansMedium,
    color: colors.foreground,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 8,
  },
  historyMain: { flex: 1 },
  historyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  historyMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  historyStatus: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.accent2,
  },
  refreshBtn: { marginTop: 12 },
}));
