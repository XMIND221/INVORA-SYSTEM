import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PaytechCheckoutSheet } from '@/components/invora/PaytechCheckoutSheet';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  formatFcfa,
  formatPaymentMethodLabel,
  formatCredits,
  pricePerCreditForQuantity,
  totalPriceForCredits,
} from '@/lib/invora-credits';
import { PARTICIPANT_ROLES, type AccessTypeItem } from '@/lib/access-types';
import { inviterCliffHint, inviterNextTierHint } from '@/lib/inviter-pricing-hints';
import { isPaytechConfigured, isPaytechTestMode } from '@/lib/paytech-env';
import {
  useCreditPurchaseHistory,
  useCreditTransactions,
  useInvalidateCredits,
} from '@/hooks/useInvoraCredits';
import {
  getCreditPurchaseStatus,
  initiateCreditPurchaseByQuantity,
} from '@/services/credit-purchase.service';
import { quoteReferralCreditPurchase, type ReferralQuote } from '@/services/referral.service';
import { peekPendingReferralCode } from '@/lib/referral-pending';
import { formatUserError } from '@/lib/user-error';
import {
  formatReferralParrainageCode,
  formatReferralParrainageInput,
  REFERRAL_CODE_PLACEHOLDER,
} from '@/lib/referral-code';

type Props = {
  onPurchaseComplete?: () => void;
  compact?: boolean;
  /** Notifie le total crédits composés (pour la grille). */
  onComposerQuantityChange?: (quantity: number) => void;
  /** Ouvre / scroll vers la grille tarifaire (parent). */
  onPressPricingGuide?: () => void;
};

type ActivityTab = 'purchases' | 'ledger';

const GUEST_TYPES = PARTICIPANT_ROLES.filter((r) => r.group === 'guest');
const TEAM_TYPES = PARTICIPANT_ROLES.filter((r) => r.group === 'team');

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

function parseQty(raw: string): number {
  const n = Number.parseInt(raw.replace(/\D/g, ''), 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(5000, n);
}

function emptyQtyMap(types: AccessTypeItem[]): Record<string, string> {
  return Object.fromEntries(types.map((t) => [t.code, '']));
}

function TypeQtyRow({
  type,
  value,
  disabled,
  onChange,
}: {
  type: AccessTypeItem;
  value: string;
  disabled?: boolean;
  onChange: (code: string, raw: string) => void;
}) {
  return (
    <View style={styles.typeRow}>
      <View style={styles.typeIcon}>
        <InvoraIcon name={type.icon} size={16} color={colors.accentText} />
      </View>
      <View style={styles.typeCopy}>
        <Text style={styles.typeLabel}>{type.label}</Text>
        <Text style={styles.typeHint}>1 crédit / accès</Text>
      </View>
      <TextInput
        value={value}
        onChangeText={(v) => onChange(type.code, v.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        style={styles.typeInput}
        maxLength={4}
        editable={!disabled}
        accessibilityLabel={`Quantité ${type.label}`}
      />
    </View>
  );
}

export function CreditPurchasePanel({
  onPurchaseComplete,
  compact = false,
  onComposerQuantityChange,
  onPressPricingGuide,
}: Props) {
  useTheme();
  const { data: history = [], isLoading: historyLoading } = useCreditPurchaseHistory(10);
  const { data: ledger = [], isLoading: ledgerLoading } = useCreditTransactions(10);
  const invalidate = useInvalidateCredits();
  const [qtyByType, setQtyByType] = useState<Record<string, string>>(() =>
    emptyQtyMap(PARTICIPANT_ROLES),
  );
  const [busy, setBusy] = useState(false);
  const [pollingId, setPollingId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const checkoutTx = useRef<string | null>(null);
  const [activityTab, setActivityTab] = useState<ActivityTab>('purchases');
  const [referralCode, setReferralCode] = useState('');
  const [quote, setQuote] = useState<ReferralQuote | null>(null);

  useEffect(() => {
    void peekPendingReferralCode().then((code) => {
      if (code) setReferralCode((cur) => cur || formatReferralParrainageCode(code));
    });
  }, []);

  const totalCredits = useMemo(
    () => PARTICIPANT_ROLES.reduce((sum, t) => sum + parseQty(qtyByType[t.code] ?? ''), 0),
    [qtyByType],
  );

  useEffect(() => {
    onComposerQuantityChange?.(totalCredits);
  }, [totalCredits, onComposerQuantityChange]);
  const catalogFcfa = totalCredits > 0 ? totalPriceForCredits(totalCredits) : 0;
  const amountFcfa = quote?.partnerCode && totalCredits > 0 ? quote.paidFcfa : catalogFcfa;

  useEffect(() => {
    let cancelled = false;
    if (totalCredits < 1) {
      setQuote(null);
      return;
    }
    const t = setTimeout(() => {
      void quoteReferralCreditPurchase(totalCredits, referralCode || undefined)
        .then((q) => {
          if (!cancelled) setQuote(q);
        })
        .catch(() => {
          if (!cancelled) setQuote(null);
        });
    }, 280);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [totalCredits, referralCode]);
  const unitPrice = totalCredits > 0 ? pricePerCreditForQuantity(totalCredits) : 0;
  const cliff = totalCredits > 0 ? inviterCliffHint(totalCredits) : null;
  const nextTier = totalCredits > 0 ? inviterNextTierHint(totalCredits) : null;
  const locked = busy || pollingId != null || Boolean(checkoutUrl);

  function setTypeQty(code: string, raw: string) {
    setQtyByType((prev) => ({ ...prev, [code]: raw }));
  }

  function clearAll() {
    setQtyByType(emptyQtyMap(PARTICIPANT_ROLES));
  }

  async function pollUntilSettled(paymentTransactionId: string) {
    setPollingId(paymentTransactionId);
    try {
      for (let i = 0; i < 12; i++) {
        await new Promise((r) => setTimeout(r, 2500));
        const status = await getCreditPurchaseStatus(paymentTransactionId);
        if (status.status === 'completed') {
          invalidate();
          onPurchaseComplete?.();
          clearAll();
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
    } catch (err) {
      Alert.alert('Erreur', formatUserError(err, 'payment'));
    } finally {
      setPollingId(null);
    }
  }

  async function handleBuy() {
    if (!isPaytechConfigured()) {
      Alert.alert('Paiement indisponible', 'PayTech n’est pas configuré sur cette app.');
      return;
    }
    if (totalCredits < 1) {
      Alert.alert('Quantité', 'Indiquez au moins 1 accès à recharger.');
      return;
    }
    setBusy(true);
    try {
      const session = await initiateCreditPurchaseByQuantity(
        totalCredits,
        referralCode.trim() || undefined,
      );
      if (!session.checkoutUrl) {
        throw new Error('La page de paiement PayTech est indisponible.');
      }
      checkoutTx.current = session.paymentTransactionId;
      setCheckoutUrl(session.checkoutUrl);
    } catch (err) {
      Alert.alert('Erreur', formatUserError(err, 'payment'));
    } finally {
      setBusy(false);
    }
  }

  const composer = (
    <View style={styles.composer}>
      <Text style={styles.sectionSub}>
        Composez votre recharge par type d’accès. Le total devient un solde unique (1 accès = 1
        crédit)
        {isPaytechTestMode() ? ' · mode test PayTech' : ''}
        {!isPaytechConfigured() ? ' · paiement indisponible' : ''}
        .
      </Text>

      <Text style={styles.groupLabel}>Accès invités</Text>
      {GUEST_TYPES.map((type) => (
        <TypeQtyRow
          key={type.code}
          type={type}
          value={qtyByType[type.code] ?? ''}
          disabled={locked}
          onChange={setTypeQty}
        />
      ))}

      <Text style={[styles.groupLabel, styles.groupLabelSpaced]}>Accès équipe</Text>
      {TEAM_TYPES.map((type) => (
        <TypeQtyRow
          key={type.code}
          type={type}
          value={qtyByType[type.code] ?? ''}
          disabled={locked}
          onChange={setTypeQty}
        />
      ))}

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total crédits</Text>
          <Text style={styles.summaryValue}>{formatCredits(totalCredits)}</Text>
        </View>
        {totalCredits > 0 ? (
          <>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Prix unitaire</Text>
              <Text style={styles.summaryMeta}>{formatFcfa(unitPrice)} / crédit</Text>
            </View>
            {quote?.partnerCode && quote.discountFcfa > 0 ? (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Réduction {formatReferralParrainageCode(quote.partnerCode)}
                </Text>
                <Text style={styles.summaryMeta}>-{formatFcfa(quote.discountFcfa)}</Text>
              </View>
            ) : null}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>À payer</Text>
              <Text style={styles.summaryTotal}>{formatFcfa(amountFcfa)}</Text>
            </View>
            {quote?.locked && quote.partnerCode ? (
              <Text style={styles.hintGold}>
                Rattaché à {formatReferralParrainageCode(quote.partnerCode)} pendant 12 mois.
              </Text>
            ) : null}
            {cliff ? <Text style={styles.hintGold}>{cliff}</Text> : null}
            {!cliff && nextTier ? <Text style={styles.hintSoft}>{nextTier}</Text> : null}
          </>
        ) : null}
      </View>

      {quote?.locked ? null : (
        <>
          <Text style={[styles.groupLabel, styles.groupLabelSpaced]}>Code Parrainage officiel</Text>
          <TextInput
            value={referralCode}
            onChangeText={(v) => setReferralCode(formatReferralParrainageInput(v))}
            placeholder={REFERRAL_CODE_PLACEHOLDER}
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!locked}
            style={styles.codeField}
            accessibilityLabel="Code Parrainage officiel INVORA"
          />
        </>
      )}

      <View style={styles.actions}>
        {totalCredits > 0 ? (
          <Pressable
            onPress={clearAll}
            disabled={locked}
            style={({ pressed }) => [styles.clearBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Effacer les quantités"
          >
            <Text style={styles.clearBtnText}>Effacer</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => void handleBuy()}
          disabled={locked || totalCredits < 1 || !isPaytechConfigured()}
          style={({ pressed }) => [
            styles.payBtn,
            (locked || totalCredits < 1 || !isPaytechConfigured()) && styles.payBtnDisabled,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={locked ? 'Action en cours' : 'Payer et recharger'}
          accessibilityState={{ disabled: locked || totalCredits < 1 || !isPaytechConfigured() }}
        >
          {locked ? (
            <ActivityIndicator color={colors.buttonText} />
          ) : (
            <Text style={styles.payBtnText}>
              {!isPaytechConfigured()
                ? 'Paiement indisponible'
                : totalCredits < 1
                  ? 'Indiquez des quantités'
                  : `Payer · ${formatFcfa(amountFcfa)}`}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );

  function closeCheckout() {
    const tx = checkoutTx.current;
    setCheckoutUrl(null);
    if (tx) void pollUntilSettled(tx);
  }

  const checkout = <PaytechCheckoutSheet url={checkoutUrl} onClose={closeCheckout} />;

  if (compact) {
    return (
      <View style={styles.compact}>
        {composer}
        {checkout}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.section}>
        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>Composer la recharge</Text>
          <Pressable
            onPress={() => onPressPricingGuide?.()}
            style={({ pressed }) => [styles.gridBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Voir la grille tarifaire"
          >
            <Text style={styles.gridBtnText}>Voir grille tarifaire</Text>
          </Pressable>
        </View>
        {composer}
      </View>

      <View style={styles.section}>
        <View style={styles.activityHead}>
          <Text style={styles.sectionTitle}>Historique</Text>
          <View style={styles.segment}>
            {(
              [
                ['purchases', 'Achats'],
                ['ledger', 'Mouvements'],
              ] as const
            ).map(([id, label]) => (
              <Pressable
                key={id}
                onPress={() => setActivityTab(id)}
                style={[styles.segmentBtn, activityTab === id && styles.segmentBtnOn]}
              >
                <Text style={[styles.segmentText, activityTab === id && styles.segmentTextOn]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {activityTab === 'purchases' ? (
          historyLoading ? (
            <ActivityIndicator color={colors.accent} style={styles.loader} />
          ) : history.length === 0 ? (
            <Text style={styles.empty}>Aucun achat pour le moment.</Text>
          ) : (
            history.map((row) => (
              <View key={row.id} style={styles.line}>
                <View style={styles.lineMain}>
                  <Text style={styles.lineTitle}>
                    {row.packLabel ?? `${row.credits} crédits`}
                  </Text>
                  <Text style={styles.lineMeta}>
                    {new Date(row.paidAt ?? row.createdAt).toLocaleDateString('fr-FR')} ·{' '}
                    {formatFcfa(row.amountFcfa)} · {formatPaymentMethodLabel(row.paymentMethod)}
                  </Text>
                </View>
                <Text style={styles.lineStatus}>{statusLabel(row.status)}</Text>
              </View>
            ))
          )
        ) : ledgerLoading ? (
          <ActivityIndicator color={colors.accent} style={styles.loader} />
        ) : ledger.length === 0 ? (
          <Text style={styles.empty}>Aucun mouvement.</Text>
        ) : (
          ledger.map((row) => (
            <View key={row.id} style={styles.line}>
              <View style={styles.lineMain}>
                <Text style={styles.lineTitle}>
                  {row.credits > 0 ? `+${formatCredits(row.credits)}` : formatCredits(row.credits)}{' '}
                  crédits
                </Text>
                <Text style={styles.lineMeta}>
                  {txTypeLabel(row.txType)} · {new Date(row.createdAt).toLocaleDateString('fr-FR')}
                </Text>
              </View>
              <Text style={styles.lineMeta}>Solde {row.balanceAfter}</Text>
            </View>
          ))
        )}

        <Pressable
          onPress={() => invalidate()}
          style={({ pressed }) => [styles.refresh, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Actualiser l’historique"
        >
          <Text style={styles.refreshText}>Actualiser</Text>
        </Pressable>
      </View>
      {checkout}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    gap: spacing.xl,
  },
  compact: {
    gap: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: colors.textPrimary,
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  gridBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
  },
  gridBtnText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.2,
    color: colors.accentText,
  },
  sectionSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  composer: {
    gap: 0,
  },
  groupLabel: {
    marginTop: spacing.sm,
    marginBottom: 4,
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  groupLabelSpaced: {
    marginTop: spacing.lg,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  typeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  typeCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  typeLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  typeHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textSecondary,
  },
  codeField: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 14,
    fontFamily: fonts.uiSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
    letterSpacing: 1.2,
  },
  typeInput: {
    width: 72,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
    textAlign: 'center',
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.textPrimary,
    paddingHorizontal: 8,
  },
  summary: {
    marginTop: spacing.md,
    gap: 8,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
  },
  summaryLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  summaryMeta: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  summaryTotal: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.accentText,
  },
  hintGold: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.accentText,
    marginTop: 2,
  },
  hintSoft: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
    marginTop: 2,
  },
  actions: {
    marginTop: spacing.md,
    gap: 10,
  },
  clearBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  clearBtnText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  payBtn: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.button,
    paddingHorizontal: 16,
  },
  payBtnDisabled: {
    opacity: 0.5,
  },
  payBtnText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.buttonText,
  },
  activityHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  segment: {
    flexDirection: 'row',
    gap: 4,
  },
  segmentBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  segmentBtnOn: {
    borderBottomWidth: 2,
    borderBottomColor: colors.textPrimary,
  },
  segmentText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  segmentTextOn: {
    fontFamily: fonts.sansSemiBold,
    color: colors.textPrimary,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  lineMain: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  lineTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  lineMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  lineStatus: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.accentText,
  },
  loader: {
    marginVertical: 16,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    paddingVertical: 12,
  },
  refresh: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
  },
  refreshText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.accentText,
  },
  pressed: {
    opacity: 0.72,
  },
}));
