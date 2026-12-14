import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { PaytechCheckoutSheet } from '@/components/invora/PaytechCheckoutSheet';
import {
  SEATING_PLAN_OPTION_FCFA,
  seatingBlocksDistribution,
  seatingVisibleToGuest,
  type SeatingPlanOption,
} from '@/lib/seating-plan-option';
import { formatFcfa } from '@/lib/invora-credits';
import { isPaytechConfigured } from '@/lib/paytech-env';
import { formatUserError } from '@/lib/user-error';
import { feedback } from '@/lib/feedback';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import {
  activateSeatingPlanTest,
  getSeatingPurchaseStatus,
  initiateSeatingPlanPurchase,
} from '@/services/seating-purchase.service';

type Props = {
  eventId: string;
  option: SeatingPlanOption;
  onChoose: (choice: 'selected' | 'declined') => void;
  onPaid?: () => void;
};

export function SeatingOptionBar({ eventId, option, onChoose, onPaid }: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const block = seatingBlocksDistribution(option);
  const live = seatingVisibleToGuest(option);
  const retained = option.choice === 'selected';
  const declined = option.choice === 'declined';
  const paid = option.paymentStatus === 'confirmed';
  const [paying, setPaying] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const txRef = useRef<string | null>(null);
  const { balance } = useInvoraCredits();
  const isTestAccount = balance.canClaimTestCredits === true;
  const [activatingTest, setActivatingTest] = useState(false);

  /** Compte test : active le plan sans passer par Bictorys. */
  async function activateTest() {
    if (activatingTest) return;
    setActivatingTest(true);
    try {
      await activateSeatingPlanTest(eventId);
      onPaid?.();
      setOpen(false);
      feedback.success('Plan de salle activé · test, sans paiement');
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Activation test impossible.', 6000);
    } finally {
      setActivatingTest(false);
    }
  }

  const status = live
    ? 'Actif sur les invitations'
    : paid
      ? 'Payé · finalisez la disposition dans le cadre'
      : retained
        ? 'Retenu · ajouté à votre récapitulatif de distribution'
        : declined
          ? 'Non retenu pour cet événement'
          : 'Pas encore activé';

  async function paySeating() {
    if (!isPaytechConfigured()) {
      Alert.alert('Paiement indisponible', 'Bictorys n’est pas configuré sur cette app.');
      return;
    }
    setPaying(true);
    try {
      if (option.choice !== 'selected') onChoose('selected');
      const session = await initiateSeatingPlanPurchase(eventId);
      if (session.alreadyPaid) {
        onPaid?.();
        Alert.alert('Plan de salle', 'Le paiement est déjà confirmé pour cet événement.');
        return;
      }
      if (!session.checkoutUrl) throw new Error('La page de paiement Bictorys est indisponible.');
      txRef.current = session.paymentTransactionId;
      setOpen(false);
      setCheckoutUrl(session.checkoutUrl);
    } catch (error) {
      Alert.alert('Paiement', formatUserError(error, 'payment'));
    } finally {
      setPaying(false);
    }
  }

  async function onCheckoutClose() {
    const tx = txRef.current;
    setCheckoutUrl(null);
    if (!tx) return;
    setPaying(true);
    try {
      for (let i = 0; i < 12; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        const statusRow = await getSeatingPurchaseStatus(tx);
        if (statusRow.status === 'completed') {
          txRef.current = null;
          onPaid?.();
          Alert.alert('Paiement confirmé', 'Le plan de salle est réglé pour cet événement.');
          return;
        }
        if (statusRow.status === 'cancelled' || statusRow.status === 'failed') {
          txRef.current = null;
          Alert.alert('Paiement non finalisé', 'Le paiement a été annulé ou a échoué.');
          return;
        }
      }
      Alert.alert(
        'Confirmation en cours',
        'Le paiement est en traitement. Le statut se mettra à jour dès la confirmation Bictorys.',
      );
    } catch (error) {
      Alert.alert('Paiement', formatUserError(error, 'payment'));
    } finally {
      setPaying(false);
    }
  }

  const chipLabel = live || paid ? 'Détails' : retained ? 'Retenu' : 'Voir';

  return (
    <>
      <PressableClean
        style={styles.row}
        onPress={() => setOpen(true)}
        pressedOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel="Option plan de salle"
      >
        <View style={styles.rowIcon}>
          <InvoraIcon name="grid" size={17} color="#9D88E6" />
          <View style={[styles.dot, live || paid ? styles.dotOn : retained ? styles.dotDue : null]} />
        </View>
        <View style={styles.rowText}>
          <View style={styles.rowTitleLine}>
            <Text style={styles.rowTitle} numberOfLines={1}>
              Plan de salle
            </Text>
            <Text style={styles.rowPrice}>{formatFcfa(SEATING_PLAN_OPTION_FCFA)}</Text>
          </View>
          <Text style={styles.rowStatus} numberOfLines={1}>
            {status}
          </Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipTxt}>{chipLabel}</Text>
        </View>
      </PressableClean>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Fermer">
          <Pressable
            style={[styles.card, { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm }]}
            onPress={() => undefined}
          >
            <View style={styles.handle} />
            <View style={styles.head}>
              <Text style={styles.kicker}>Option</Text>
              <Text style={styles.price}>{formatFcfa(SEATING_PLAN_OPTION_FCFA)}</Text>
            </View>
            <Text style={styles.title}>Plan de salle interactif</Text>
            <Text style={styles.body}>
              Chaque invité voit seulement sa zone et réserve une place. Le paiement vaut pour cet événement uniquement.
            </Text>
            <Text style={styles.status}>{status}</Text>
            {block ? <Text style={styles.block}>{block}</Text> : null}
            <View style={styles.actions}>
              {paid ? null : retained ? (
                <>
                  {/* Pas de paiement direct ici (règle App Store) : l’option est réglée via le
                      récapitulatif envoyé sur WhatsApp au moment de distribuer. */}
                  <View style={styles.primary}>
                    <Text style={styles.primaryTxt}>Inclus dans votre récapitulatif</Text>
                  </View>
                  <PressableClean
                    style={styles.ghost}
                    onPress={() => {
                      onChoose('declined');
                      setOpen(false);
                    }}
                    pressedOpacity={0.9}
                  >
                    <Text style={styles.ghostTxt}>Retirer l’option</Text>
                  </PressableClean>
                </>
              ) : (
                <>
                  <PressableClean style={styles.primary} onPress={() => onChoose('selected')} pressedOpacity={0.9}>
                    <Text style={styles.primaryTxt}>Activer pour cet événement</Text>
                  </PressableClean>
                  {declined ? null : (
                    <PressableClean
                      style={styles.ghost}
                      onPress={() => {
                        onChoose('declined');
                        setOpen(false);
                      }}
                      pressedOpacity={0.9}
                    >
                      <Text style={styles.ghostTxt}>Continuer sans plan</Text>
                    </PressableClean>
                  )}
                </>
              )}
              {!paid && isTestAccount ? (
                <PressableClean
                  style={styles.testBtn}
                  onPress={() => void activateTest()}
                  disabled={activatingTest}
                  pressedOpacity={0.9}
                  accessibilityRole="button"
                  accessibilityLabel="Activer le plan de salle en test, sans paiement"
                >
                  {activatingTest ? (
                    <ActivityIndicator color="#9D88E6" />
                  ) : (
                    <>
                      <Text style={styles.testBtnTxt}>Activer en test · sans paiement</Text>
                      <Text style={styles.testBtnSub}>Compte test uniquement</Text>
                    </>
                  )}
                </PressableClean>
              ) : null}
              <PressableClean style={styles.ghost} onPress={() => setOpen(false)} pressedOpacity={0.9}>
                <Text style={styles.ghostTxt}>Fermer</Text>
              </PressableClean>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      <PaytechCheckoutSheet url={checkoutUrl} onClose={() => void onCheckoutClose()} />
    </>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.32)',
    backgroundColor: '#0E1218',
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(157,136,230,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.3)',
  },
  dot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#0E1218',
    backgroundColor: 'rgba(255,248,238,0.35)',
  },
  dotOn: { backgroundColor: '#4CC38A' },
  dotDue: { backgroundColor: '#7C689C' },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  rowTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: 'rgba(255,248,238,0.95)', flexShrink: 1 },
  rowPrice: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: '#9D88E6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(157,136,230,0.12)',
    overflow: 'hidden',
  },
  rowStatus: { fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,248,238,0.6)' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#9D88E6',
  },
  chipTxt: { fontFamily: fonts.sansBold, fontSize: 12, color: '#0B0E13' },
  testBtn: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.5)',
    backgroundColor: '#0B0E13',
  },
  testBtnTxt: { fontFamily: fonts.sansBold, fontSize: 14, color: '#9D88E6' },
  testBtnSub: { fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 0.6, color: 'rgba(255,248,238,0.55)' },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  card: {
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.card,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
    backgroundColor: colors.border,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  price: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  body: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  status: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
  block: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: colors.textPrimary },
  actions: { gap: 8, marginTop: 2 },
  primary: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.button,
  },
  primaryTxt: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.buttonText },
  ghost: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
  },
  ghostTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textSecondary },
}));
