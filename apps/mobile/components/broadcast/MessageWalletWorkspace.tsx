import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Alert, Platform, Text, View } from 'react-native';
import { PaytechCheckoutSheet } from '@/components/invora/PaytechCheckoutSheet';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatFcfa } from '@/lib/invora-credits';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { isPaytechConfigured } from '@/lib/paytech-env';
import {
  getMyMessageWallet,
  getPaymentStatus,
  initiateMessagePackPurchase,
  type MessagePack,
  type MessageWalletEntry,
} from '@/services/message-wallet.service';
import { CardBrandWatermark } from '@/components/ux/CardBrandWatermark';

const REASON_LABEL: Record<MessageWalletEntry['reason'], string> = {
  purchase: 'Achat de pack',
  broadcast: 'Envoi aux invités',
  refund_undelivered: 'Message non délivré (recrédité)',
  admin_adjust: 'Ajustement INVORA',
};

const REASON_ICON: Record<MessageWalletEntry['reason'], InvoraIconName> = {
  purchase: 'add-circle',
  broadcast: 'send',
  refund_undelivered: 'refresh',
  admin_adjust: 'settings',
};

const n = (v: number) => v.toLocaleString('fr-FR');

/** Sur iPhone, les packs de messages ne se vendent pas dans l’app (règle App Store 3.1.1). */
const IOS_NO_PURCHASE = Platform.OS === 'ios';

export function useMessageWallet() {
  return useQuery({ queryKey: ['message-wallet'], queryFn: getMyMessageWallet, staleTime: 15_000 });
}

/** Portefeuille « Messages WhatsApp » : solde, packs, historique. Séparé des crédits d'accès. */
export function MessageWalletScreen() {
  useTheme();
  const qc = useQueryClient();
  const wallet = useMessageWallet();
  const [busyPack, setBusyPack] = useState<string | null>(null);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const busy = busyPack !== null;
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

  const packs = wallet.data?.packs ?? [];
  const perMsg = (p: MessagePack) => p.amountFcfa / p.messages;
  const basePer = packs.length ? Math.max(...packs.map(perMsg)) : 0;
  const bestPer = packs.length ? Math.min(...packs.map(perMsg)) : 0;
  const selected = packs.find((p) => p.code === selectedCode) ?? packs[0] ?? null;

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
          {/* ── Solde ─────────────────────────────────────────── */}
          <View style={styles.hero}>
            <CardBrandWatermark />
            <View style={styles.heroTop}>
              <View style={styles.waBadge}>
                <InvoraIcon name="logo-whatsapp" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.heroEyebrow}>VOTRE SOLDE WHATSAPP</Text>
            </View>
            <View style={styles.balanceRow}>
              <Text style={styles.balance}>{n(wallet.data.balance)}</Text>
              <Text style={styles.balanceUnit}>messages</Text>
            </View>
            <View style={styles.facts}>
              <Fact icon="person" text="1 message = 1 invité prévenu" />
              <Fact icon="refresh" text="Non délivré = recrédité" />
              <Fact icon="calendar" text="N’expire jamais, tous vos événements" />
            </View>
          </View>

          {/* Règle App Store 3.1.1 : pas d’achat de messages dans l’app iPhone. */}
          {IOS_NO_PURCHASE ? (
            <Text style={styles.secure}>Ajoutez des messages dans le récapitulatif de votre événement, au moment de distribuer : ils arrivent sur ce solde dès sa validation.</Text>
          ) : (
          <>
          {/* ── Packs ─────────────────────────────────────────── */}
          <Step index="01" title="Choisir un pack" />
          <View style={styles.packs}>
            {packs.map((pack) => {
              const on = selected?.code === pack.code;
              const per = perMsg(pack);
              const saving = basePer > 0 ? Math.round((1 - per / basePer) * 100) : 0;
              const best = per === bestPer && packs.length > 1;
              return (
                <PressableClean
                  key={pack.code}
                  style={[styles.pack, on && styles.packOn]}
                  onPress={() => setSelectedCode(pack.code)}
                  disabled={busy}
                  pressedOpacity={0.9}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${String(pack.messages)} messages pour ${formatFcfa(pack.amountFcfa)}`}
                >
                  <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
                  <View style={styles.flex1}>
                    <View style={styles.packTitleRow}>
                      <Text style={styles.packCount}>{n(pack.messages)}</Text>
                      <Text style={styles.packUnit}>messages</Text>
                      {best ? <Text style={[styles.badge, styles.badgeBest]}>MEILLEUR PRIX</Text> : null}
                    </View>
                    <Text style={styles.packPer}>
                      {n(Math.round(per))} F / message{saving > 0 ? ` · −${String(saving)} %` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.packPrice, on && styles.packPriceOn]}>{formatFcfa(pack.amountFcfa)}</Text>
                </PressableClean>
              );
            })}
          </View>

          {selected ? (
            <View style={styles.checkout}>
              <View style={styles.checkoutRow}>
                <Text style={styles.checkoutLabel}>Après l’achat</Text>
                <Text style={styles.checkoutValue}>{n(wallet.data.balance + selected.messages)} messages</Text>
              </View>
              <CtaButton
                label={`Payer ${formatFcfa(selected.amountFcfa)}`}
                icon={<InvoraIcon name="lock-closed" size={15} color={colors.buttonText} />}
                onPress={() => void buy(selected)}
                loading={busy}
                disabled={busy}
                size="lg"
              />
              <Text style={styles.secure}>Paiement sécurisé · Wave, Orange Money ou carte</Text>
            </View>
          ) : null}
          </>
          )}

          {/* ── Historique ────────────────────────────────────── */}
          {wallet.data.history.length > 0 ? (
            <>
              <Step index="—" title="Historique" />
              {wallet.data.history.map((h) => (
                <View key={h.id} style={styles.row}>
                  <View style={[styles.rowIcon, h.delta > 0 && styles.rowIconPos]}>
                    <InvoraIcon
                      name={REASON_ICON[h.reason]}
                      size={15}
                      color={h.delta > 0 ? colors.success : colors.textSecondary}
                    />
                  </View>
                  <View style={styles.flex1}>
                    <Text style={styles.rowTitle}>{REASON_LABEL[h.reason]}</Text>
                    <Text style={styles.rowMeta} numberOfLines={1}>
                      {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(h.at))}
                      {h.note ? ` · ${h.note}` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.delta, h.delta > 0 && styles.deltaPos]}>
                    {h.delta > 0 ? '+' : ''}
                    {n(h.delta)}
                  </Text>
                </View>
              ))}
            </>
          ) : null}
        </View>
      )}
      {IOS_NO_PURCHASE ? null : <PaytechCheckoutSheet url={checkoutUrl} onClose={() => void onCheckoutClose()} />}
    </MobileShell>
  );
}

function Step({ index, title }: { index: string; title: string }) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepIndex}>{index}</Text>
      <Text style={styles.stepTitle}>{title}</Text>
      <View style={styles.stepRule} />
    </View>
  );
}

function Fact({ icon, text }: { icon: InvoraIconName; text: string }) {
  return (
    <View style={styles.fact}>
      <InvoraIcon name={icon} size={13} color={colors.accent} />
      <Text style={styles.factText}>{text}</Text>
    </View>
  );
}

const DIVIDER = 'rgba(128,128,128,0.28)';

const styles = createThemedStyles(() => ({
  body: { paddingHorizontal: spacing.screenGutter, paddingTop: spacing.md, paddingBottom: 56, gap: spacing.md },
  flex1: { flex: 1 },

  hero: { overflow: 'hidden', borderRadius: radius.xl, padding: spacing.lg, backgroundColor: colors.surfaceInverse },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  waBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.whatsapp,
  },
  heroEyebrow: { flex: 1, fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.accent },
  balanceRow: { marginTop: spacing.md, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  balance: { fontFamily: fonts.displaySemiBold, fontSize: 44, letterSpacing: -1, color: colors.textOnInverse },
  balanceUnit: { fontFamily: fonts.sans, fontSize: 15, color: colors.textOnInverse, opacity: 0.65 },
  facts: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: DIVIDER, gap: 8 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  factText: { fontFamily: fonts.sans, fontSize: 12, color: colors.textOnInverse, opacity: 0.75 },

  step: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: spacing.sm },
  stepIndex: { fontFamily: fonts.monoSemiBold, fontSize: 11, color: colors.accentText },
  stepTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  stepRule: { flex: 1, height: 1, backgroundColor: colors.border },

  packs: { gap: 8 },
  pack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  packOn: { borderColor: colors.accent, backgroundColor: colors.surfaceElevated },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  packTitleRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 },
  packCount: { fontFamily: fonts.displaySemiBold, fontSize: 20, color: colors.textPrimary },
  packUnit: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  packPer: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  packPrice: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  packPriceOn: { color: colors.accentText },
  badge: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 9,
    letterSpacing: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  badgeBest: { color: colors.success, backgroundColor: colors.successSubtle },

  checkout: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  checkoutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  checkoutLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  checkoutValue: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  secure: { alignSelf: 'center', fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
  rowIconPos: { backgroundColor: colors.successSubtle },
  rowTitle: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },
  rowMeta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  delta: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textSecondary },
  deltaPos: { color: colors.success },
}));
