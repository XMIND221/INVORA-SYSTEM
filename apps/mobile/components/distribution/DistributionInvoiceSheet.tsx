import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CreditPricingGuide } from '@/components/credits/CreditPricingGuide';
import { PaytechCheckoutSheet } from '@/components/invora/PaytechCheckoutSheet';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  creditShortfall,
  formatCredits,
  formatFcfa,
  pricePerCreditForQuantity,
  SECURITY_SCANNER_SEAT_FCFA,
} from '@/lib/invora-credits';
import { isPaytechConfigured } from '@/lib/paytech-env';
import type { SeatingInvoiceLine } from '@/lib/seating-plan-option';
import { formatUserError } from '@/lib/user-error';
import {
  getCreditPurchaseStatus,
  initiateCreditPurchaseByQuantity,
} from '@/services/credit-purchase.service';
import {
  getSeatingPurchaseStatus,
  initiateSeatingPlanPurchase,
} from '@/services/seating-purchase.service';

type Props = {
  visible: boolean;
  eventId: string;
  eventTitle: string;
  guestName: string;
  /** Invitations encore à envoyer, couvertes par ce règlement. */
  invitationCount: number;
  /** Sièges agent scanner configurés sur l’événement. 1 siège = 1 000 FCFA. */
  scannerQty: number;
  coverCredits: number;
  seatingLine: SeatingInvoiceLine | null;
  seatingBlock: string | null;
  onClose: () => void;
  onCreditsSettled: () => Promise<void>;
  onSeatingSettled?: () => Promise<void>;
  onDistribute: () => void;
};

/**
 * Facture affichée au moment de distribuer.
 * Le bouton règle d’abord les crédits manquants via PayTech.
 * L’envoi ne part qu’après une confirmation de paiement, jamais sur le tap seul.
 */
export function DistributionInvoiceSheet({
  visible,
  eventId,
  eventTitle,
  guestName,
  invitationCount,
  scannerQty,
  coverCredits,
  seatingLine,
  seatingBlock,
  onClose,
  onCreditsSettled,
  onSeatingSettled,
  onDistribute,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const [paying, setPaying] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const txRef = useRef<string | null>(null);
  const payKind = useRef<'credits' | 'seating'>('credits');

  const count = Math.max(0, invitationCount);
  const scannerSeats = Math.max(0, Math.floor(scannerQty));
  const unitFcfa = count > 0 ? pricePerCreditForQuantity(count) : 0;
  const catalogFcfa = count * unitFcfa;
  const scannerFcfa = scannerSeats * SECURITY_SCANNER_SEAT_FCFA;
  const coveredInvites = Math.min(Math.max(0, coverCredits), count);
  const coveredSeats = Math.min(Math.max(0, coverCredits - count), scannerSeats);
  const coveredFcfa = coveredInvites * unitFcfa + coveredSeats * SECURITY_SCANNER_SEAT_FCFA;
  const inviteDueFcfa = (count - coveredInvites) * unitFcfa;
  const scannerDueFcfa = (scannerSeats - coveredSeats) * SECURITY_SCANNER_SEAT_FCFA;
  const distributionDueFcfa = inviteDueFcfa + scannerDueFcfa;
  const shortfall = creditShortfall(coverCredits, count + scannerSeats);
  const seatingDue = seatingLine?.status === 'due';
  const seatingPaid = seatingLine?.status === 'paid';
  const canSend = shortfall <= 0 && !seatingBlock;

  async function settleThenSend() {
    if (seatingDue) {
      await paySeating();
      return;
    }
    if (shortfall > 0) {
      await payShortfall();
      return;
    }
    if (seatingBlock) {
      Alert.alert('Distribution en attente', seatingBlock);
      return;
    }
    onDistribute();
  }

  async function paySeating() {
    if (!isPaytechConfigured()) {
      Alert.alert('Paiement indisponible', 'PayTech n’est pas configuré sur cette app.');
      return;
    }
    setPaying(true);
    try {
      const session = await initiateSeatingPlanPurchase(eventId);
      if (session.alreadyPaid) {
        await onSeatingSettled?.();
        if (shortfall <= 0) onDistribute();
        return;
      }
      if (!session.checkoutUrl) throw new Error('La page de paiement PayTech est indisponible.');
      payKind.current = 'seating';
      txRef.current = session.paymentTransactionId;
      setCheckoutUrl(session.checkoutUrl);
    } catch (error) {
      Alert.alert('Paiement', formatUserError(error, 'payment'));
    } finally {
      setPaying(false);
    }
  }

  async function payShortfall() {
    if (!isPaytechConfigured()) {
      Alert.alert('Paiement indisponible', 'PayTech n’est pas configuré sur cette app.');
      return;
    }
    if (shortfall < 1) return;
    setPaying(true);
    try {
      const session = await initiateCreditPurchaseByQuantity(shortfall);
      if (!session.checkoutUrl) {
        throw new Error('La page de paiement PayTech est indisponible.');
      }
      payKind.current = 'credits';
      txRef.current = session.paymentTransactionId;
      setCheckoutUrl(session.checkoutUrl);
    } catch (error) {
      Alert.alert('Paiement', formatUserError(error, 'payment'));
    } finally {
      setPaying(false);
    }
  }

  async function onCheckoutClose() {
    const tx = txRef.current;
    const kind = payKind.current;
    setCheckoutUrl(null);
    if (!tx) return;
    setPaying(true);
    try {
      for (let i = 0; i < 12; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        if (kind === 'seating') {
          const status = await getSeatingPurchaseStatus(tx);
          if (status.status === 'completed') {
            txRef.current = null;
            await onSeatingSettled?.();
            Alert.alert('Plan de salle réglé', 'Le paiement 10 000 FCFA est confirmé.');
            return;
          }
          if (status.status === 'cancelled' || status.status === 'failed') {
            txRef.current = null;
            Alert.alert('Paiement non finalisé', 'Le plan de salle n’est pas réglé. Rien n’a été envoyé.');
            return;
          }
        } else {
          const status = await getCreditPurchaseStatus(tx);
          if (status.status === 'completed') {
            txRef.current = null;
            await onCreditsSettled();
            if (seatingBlock) {
              Alert.alert(
                'Crédits réglés',
                'Le paiement des invitations est confirmé. Réglez encore le plan de salle pour envoyer.',
              );
              return;
            }
            onDistribute();
            return;
          }
          if (status.status === 'cancelled' || status.status === 'failed') {
            txRef.current = null;
            Alert.alert('Paiement non finalisé', 'Le paiement a été annulé ou a échoué. Rien n’a été envoyé.');
            return;
          }
        }
      }
      Alert.alert(
        'Confirmation en cours',
        'Le paiement est en traitement. L’envoi attend la confirmation PayTech.',
      );
    } catch (error) {
      Alert.alert('Paiement', formatUserError(error, 'payment'));
    } finally {
      setPaying(false);
    }
  }

  const payLabel = seatingDue
    ? `Régler le plan · ${formatFcfa(seatingLine?.amountFcfa ?? 0)}`
    : shortfall > 0
      ? `Régler · ${formatFcfa(distributionDueFcfa)}`
      : seatingBlock
        ? 'Distribution en attente'
        : 'Distribuer';

  return (
    <>
      <Modal visible={visible && checkoutUrl == null} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
        <View style={[styles.sheet, { paddingTop: insets.top + spacing.sm, paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <View style={styles.bar}>
            <Text style={styles.kicker}>Montant à payer</Text>
            <PressableClean onPress={onClose} pressedOpacity={0.8} accessibilityRole="button" accessibilityLabel="Fermer le règlement">
              <Text style={styles.close}>Fermer</Text>
            </PressableClean>
          </View>
          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>{eventTitle}</Text>
            <Text style={styles.hint}>
              {guestName
                ? `Montant à payer avant l’envoi. ${guestName} reçoit l’invitation ensuite.`
                : 'Montant à payer avant l’envoi des invitations.'}
            </Text>

            {count > 0 ? (
              <View style={styles.block}>
                <Text style={styles.blockTitle}>Invitations à distribuer</Text>
                <Text style={styles.blockText}>Nombre encore à envoyer, au tarif de cette quantité.</Text>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Nombre</Text>
                  <Text style={styles.metricValue}>{formatCredits(count)}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Prix unitaire</Text>
                  <Text style={styles.metricValue}>{formatFcfa(unitFcfa)}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Montant</Text>
                  <Text style={styles.metricStrong}>{formatFcfa(catalogFcfa)}</Text>
                </View>
                <PressableClean
                  style={styles.gridBtn}
                  onPress={() => setShowGrid((open) => !open)}
                  pressedOpacity={0.88}
                  accessibilityRole="button"
                  accessibilityLabel="Voir la grille tarifaire"
                >
                  <Text style={styles.gridBtnLabel}>{showGrid ? 'Masquer la grille' : 'Voir grille tarifaire'}</Text>
                </PressableClean>
                {showGrid ? <CreditPricingGuide activeQuantity={count} /> : null}
              </View>
            ) : null}

            {scannerSeats > 0 ? (
              <View style={styles.block}>
                <Text style={styles.blockTitle}>Agent scanner</Text>
                <Text style={styles.blockText}>Un siège coûte {formatFcfa(SECURITY_SCANNER_SEAT_FCFA)}.</Text>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Nombre</Text>
                  <Text style={styles.metricValue}>{formatCredits(scannerSeats)}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Prix unitaire</Text>
                  <Text style={styles.metricValue}>{formatFcfa(SECURITY_SCANNER_SEAT_FCFA)}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Montant</Text>
                  <Text style={styles.metricStrong}>{formatFcfa(scannerFcfa)}</Text>
                </View>
              </View>
            ) : null}

            {seatingLine ? (
              <View style={styles.block}>
                <Text style={styles.blockTitle}>Plan de salle</Text>
                <Text style={styles.blockText}>
                  {seatingPaid ? 'Option retenue, paiement confirmé.' : 'Option retenue pour cet événement.'}
                </Text>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Montant</Text>
                  <Text style={styles.metricStrong}>{formatFcfa(seatingLine.amountFcfa)}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Statut</Text>
                  <Text style={styles.metricValue}>{seatingPaid ? 'Réglé' : 'À régler'}</Text>
                </View>
              </View>
            ) : null}

            <View style={styles.totalCard}>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Sous-total envoi</Text>
                <Text style={styles.metricValue}>{formatFcfa(catalogFcfa + scannerFcfa)}</Text>
              </View>
              {coveredFcfa > 0 ? (
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>
                    Déjà couvert
                    {coveredInvites > 0 ? ` · ${formatCredits(coveredInvites)} invitation${coveredInvites > 1 ? 's' : ''}` : ''}
                    {coveredSeats > 0 ? ` · ${formatCredits(coveredSeats)} siège${coveredSeats > 1 ? 's' : ''}` : ''}
                  </Text>
                  <Text style={styles.metricValue}>− {formatFcfa(coveredFcfa)}</Text>
                </View>
              ) : null}
              <View style={styles.metric}>
                <Text style={styles.totalLabel}>À régler pour l’envoi</Text>
                <Text style={styles.totalValue}>{formatFcfa(distributionDueFcfa)}</Text>
              </View>
              {seatingDue && seatingLine ? (
                <View style={styles.metric}>
                  <Text style={styles.totalLabel}>Plan de salle à régler</Text>
                  <Text style={styles.totalValue}>{formatFcfa(seatingLine.amountFcfa)}</Text>
                </View>
              ) : null}
            </View>

            {seatingDue ? (
              <Text style={styles.note}>
                Le bouton règle d’abord le plan de salle ({formatFcfa(seatingLine?.amountFcfa ?? 0)}). Les invitations se règlent ensuite.
              </Text>
            ) : null}
            {seatingBlock ? <Text style={styles.warn}>{seatingBlock}</Text> : null}
          </ScrollView>
          <View style={styles.footer}>
            {paying ? (
              <ActivityIndicator color={colors.gold} />
            ) : (
              <CtaButton
                label={payLabel}
                variant={canSend ? 'whatsapp' : 'braise'}
                onPress={() => void settleThenSend()}
                disabled={
                  paying ||
                  ((seatingDue || shortfall > 0) && !isPaytechConfigured()) ||
                  (shortfall <= 0 && !seatingDue && Boolean(seatingBlock))
                }
              />
            )}
            {shortfall > 0 && !isPaytechConfigured() ? (
              <Text style={styles.note}>Paiement indisponible sur cette app.</Text>
            ) : null}
          </View>
        </View>
      </Modal>
      <PaytechCheckoutSheet url={checkoutUrl} onClose={() => void onCheckoutClose()} />
    </>
  );
}

const styles = createThemedStyles(() => ({
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  close: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.accentText,
  },
  body: { gap: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.lg },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  block: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  gridBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.button,
  },
  gridBtnLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.buttonText,
  },
  blockTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  blockText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metricLabel: { flex: 1, fontFamily: fonts.sans, fontSize: 15, color: colors.textSecondary },
  metricValue: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textPrimary },
  metricStrong: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.textPrimary },
  totalCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  totalLabel: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  totalValue: { fontFamily: fonts.displaySemiBold, fontSize: 22, color: colors.foreground },
  note: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  warn: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textPrimary },
  footer: { gap: spacing.sm, paddingTop: spacing.sm },
}));
