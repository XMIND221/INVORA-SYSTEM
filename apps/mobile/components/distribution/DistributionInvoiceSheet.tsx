import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Modal, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { formatCredits, formatFcfa } from '@/lib/invora-credits';
import type { SeatingInvoiceLine } from '@/lib/seating-plan-option';
import { formatUserError } from '@/lib/user-error';
import {
  finalizeEventInvoice,
  getEventOpenInvoice,
  previewEventInvoice,
  sendInvoiceOnWhatsApp,
  type InvoicePreview,
  type OrganizerInvoice,
} from '@/services/organizer-invoice.service';

type Props = {
  visible: boolean;
  eventId: string;
  eventTitle: string;
  guestName: string;
  /** Invitations encore à envoyer. */
  invitationCount: number;
  /** Sièges agent scanner configurés sur l’événement. */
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
 * Récapitulatif avant distribution.
 *
 * Règle App Store (3.1.1) : sur iPhone, aucun prix, aucun bouton ni lien de paiement dans l’app.
 * L’organisateur ajuste son récapitulatif, le finalise, et le reçoit sur WhatsApp (PDF + lien).
 * Le règlement se fait hors de l’app ; la distribution se débloque à la confirmation du paiement.
 * Sur Android et le web, le même écran s’appelle « Facture » et affiche les montants.
 */
export function DistributionInvoiceSheet({
  visible,
  eventId,
  eventTitle,
  invitationCount,
  scannerQty,
  seatingLine,
  seatingBlock,
  onClose,
  onCreditsSettled,
  onSeatingSettled,
  onDistribute,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const { profile, user } = useAuth();
  const showPrices = Platform.OS !== 'ios';
  const title = showPrices ? 'Facture' : 'Récapitulatif';

  const [invitations, setInvitations] = useState(Math.max(0, invitationCount));
  const [seats, setSeats] = useState(Math.max(0, Math.floor(scannerQty)));
  const [seating, setSeating] = useState(Boolean(seatingLine));
  const [messagePack, setMessagePack] = useState<string | null>(null);
  const [whatsapp, setWhatsapp] = useState('');
  const [preview, setPreview] = useState<InvoicePreview | null>(null);
  const [invoice, setInvoice] = useState<OrganizerInvoice | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(true);
  const seq = useRef(0);

  // Réinitialise à chaque ouverture, puis reprend une facture déjà envoyée.
  useEffect(() => {
    if (!visible) return;
    setInvitations(Math.max(0, invitationCount));
    setSeats(Math.max(0, Math.floor(scannerQty)));
    setSeating(Boolean(seatingLine));
    setWhatsapp((profile?.phone ?? user?.phone ?? '').trim());
    setEditing(true);
    setInvoice(null);
    void (async () => {
      try {
        const open = await getEventOpenInvoice(eventId);
        if (open?.status === 'sent') {
          setInvoice(open);
          setEditing(false);
        }
      } catch {
        /* pas de facture ouverte : on reste sur le récapitulatif */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, eventId]);

  const refreshPreview = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    try {
      const next = await previewEventInvoice({ eventId, invitations, scannerSeats: seats, seating, messagePack });
      if (id === seq.current) setPreview(next);
    } catch (error) {
      if (id === seq.current) setPreview(null);
      if (__DEV__) console.warn('[invoice] preview', error);
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [eventId, invitations, seats, seating, messagePack]);

  useEffect(() => {
    if (!visible || !editing) return;
    const t = setTimeout(() => void refreshPreview(), 250);
    return () => clearTimeout(t);
  }, [visible, editing, refreshPreview]);

  const total = preview?.totalFcfa ?? 0;
  const nothingDue = preview != null && total <= 0;

  async function finalize() {
    if (nothingDue) {
      if (seatingBlock) {
        Alert.alert('Distribution en attente', seatingBlock);
        return;
      }
      onDistribute();
      return;
    }
    const digits = whatsapp.replace(/\D/g, '');
    if (digits.length < 8) {
      Alert.alert('Numéro WhatsApp', 'Indiquez le numéro WhatsApp qui recevra votre récapitulatif.');
      return;
    }
    setBusy(true);
    try {
      const res = await finalizeEventInvoice({ eventId, invitations, scannerSeats: seats, seating, whatsapp, messagePack });
      if (res.nothingToPay || !res.invoice) {
        onDistribute();
        return;
      }
      setInvoice(res.invoice);
      setEditing(false);
      const sent = await sendInvoiceOnWhatsApp(res.invoice.id);
      if (!sent.sent) {
        Alert.alert(
          'Envoi WhatsApp',
          'Votre récapitulatif est prêt mais l’envoi WhatsApp n’a pas abouti. Touchez « Renvoyer sur WhatsApp ».',
        );
      }
    } catch (error) {
      Alert.alert(title, formatUserError(error, 'payment'));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (!invoice) return;
    setBusy(true);
    try {
      const sent = await sendInvoiceOnWhatsApp(invoice.id, true);
      Alert.alert('WhatsApp', sent.sent ? 'Récapitulatif renvoyé sur WhatsApp.' : 'L’envoi n’a pas abouti. Réessayez dans un instant.');
    } finally {
      setBusy(false);
    }
  }

  async function checkValidated() {
    setBusy(true);
    try {
      const open = await getEventOpenInvoice(eventId);
      if (open?.status === 'paid') {
        await onCreditsSettled();
        if (open.seating) await onSeatingSettled?.();
        Alert.alert('Validé', 'Votre distribution peut démarrer.');
        onDistribute();
        return;
      }
      if (open) setInvoice(open);
      Alert.alert(
        'En attente',
        showPrices
          ? 'Le règlement n’est pas encore confirmé. La distribution démarrera dès sa confirmation.'
          : 'Votre récapitulatif n’est pas encore validé. Votre distribution démarrera dès sa validation.',
      );
    } catch (error) {
      Alert.alert(title, formatUserError(error, 'payment'));
    } finally {
      setBusy(false);
    }
  }

  const stepper = (label: string, value: number, setValue: (n: number) => void, max: number, hint?: string) => (
    <View style={styles.metric}>
      <View style={{ flex: 1 }}>
        <Text style={styles.metricLabelStrong}>{label}</Text>
        {hint ? <Text style={styles.note}>{hint}</Text> : null}
      </View>
      <View style={styles.stepper}>
        <PressableClean
          style={styles.stepBtn}
          onPress={() => setValue(Math.max(0, value - 1))}
          accessibilityRole="button"
          accessibilityLabel={`Diminuer ${label}`}
        >
          <Text style={styles.stepTxt}>−</Text>
        </PressableClean>
        <Text style={styles.stepValue}>{formatCredits(value)}</Text>
        <PressableClean
          style={styles.stepBtn}
          onPress={() => setValue(Math.min(max, value + 1))}
          accessibilityRole="button"
          accessibilityLabel={`Augmenter ${label}`}
        >
          <Text style={styles.stepTxt}>+</Text>
        </PressableClean>
      </View>
    </View>
  );

  const seatingOption = preview?.options.find((o) => o.key === 'seating');

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.sheet, { paddingTop: insets.top + spacing.sm, paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <View style={styles.bar}>
          <Text style={styles.kicker}>{title}</Text>
          <PressableClean onPress={onClose} pressedOpacity={0.8} accessibilityRole="button" accessibilityLabel="Fermer">
            <Text style={styles.close}>Fermer</Text>
          </PressableClean>
        </View>

        {editing ? (
          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>{eventTitle}</Text>
            <Text style={styles.hint}>
              Vérifiez et ajustez votre configuration avant de lancer la distribution.
            </Text>

            <View style={styles.block}>
              <Text style={styles.blockTitle}>Votre configuration</Text>
              {stepper('Invitations', invitations, setInvitations, 5000)}
              {stepper('Agents scanner', seats, setSeats, 200, 'Personnes qui scannent les accès à l’entrée.')}
              {seating ? (
                <View style={styles.metric}>
                  <Text style={styles.metricLabelStrong}>Plan de salle interactif</Text>
                  <PressableClean onPress={() => setSeating(false)} accessibilityRole="button" accessibilityLabel="Retirer le plan de salle">
                    <Text style={styles.link}>Retirer</Text>
                  </PressableClean>
                </View>
              ) : null}
            </View>

            {seatingOption ? (
              <View style={styles.block}>
                <Text style={styles.blockTitle}>Options disponibles</Text>
                <View style={styles.metric}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.metricLabelStrong}>{seatingOption.label}</Text>
                    {seatingOption.description ? <Text style={styles.note}>{seatingOption.description}</Text> : null}
                    {showPrices && seatingOption.amountFcfa ? (
                      <Text style={styles.note}>{formatFcfa(seatingOption.amountFcfa)}</Text>
                    ) : null}
                  </View>
                  <PressableClean
                    style={styles.activate}
                    onPress={() => setSeating(true)}
                    accessibilityRole="button"
                    accessibilityLabel={`Activer ${seatingOption.label}`}
                  >
                    <Text style={styles.activateTxt}>Activer</Text>
                  </PressableClean>
                </View>
              </View>
            ) : null}

            {preview?.messagePacks?.length ? (
              <View style={styles.block}>
                <Text style={styles.blockTitle}>Messages WhatsApp</Text>
                <Text style={styles.note}>Pour prévenir vos invités pendant l’événement. 1 message = 1 invité prévenu.</Text>
                <View style={styles.packRow}>
                  {[null, ...preview.messagePacks.map((p) => p.code)].map((code) => {
                    const pack = preview.messagePacks?.find((p) => p.code === code);
                    const on = messagePack === code;
                    return (
                      <PressableClean
                        key={code ?? 'none'}
                        style={[styles.packChip, on && styles.packChipOn]}
                        onPress={() => setMessagePack(code)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: on }}
                        accessibilityLabel={pack ? `${String(pack.messages)} messages` : 'Aucun pack de messages'}
                      >
                        <Text style={[styles.packChipTxt, on && styles.packChipTxtOn]}>
                          {pack ? `${pack.messages.toLocaleString('fr-FR')} msg` : 'Aucun'}
                        </Text>
                        {pack && showPrices ? (
                          <Text style={[styles.packChipSub, on && styles.packChipTxtOn]}>{formatFcfa(pack.amountFcfa)}</Text>
                        ) : null}
                      </PressableClean>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {showPrices && preview ? (
              <View style={styles.totalCard}>
                {preview.lines
                  .filter((l) => l.key === 'credits' || l.key === 'seating' || l.key === 'messages')
                  .map((l) => (
                    <View key={l.key} style={styles.metric}>
                      <Text style={styles.metricLabel}>
                        {l.label}
                        {l.key === 'credits' ? ` · ${formatCredits(l.quantity ?? 0)}` : ''}
                        {l.key === 'messages' ? ` · ${(l.quantity ?? 0).toLocaleString('fr-FR')} messages` : ''}
                        {l.key === 'credits' && (l.covered ?? 0) > 0 ? ` (${formatCredits(l.covered ?? 0)} déjà couverts)` : ''}
                      </Text>
                      <Text style={styles.metricValue}>{l.alreadyPaid ? 'Réglé' : formatFcfa(l.amountFcfa ?? 0)}</Text>
                    </View>
                  ))}
                <View style={styles.metric}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>{formatFcfa(total)}</Text>
                </View>
                {total > 0 ? <Text style={styles.note}>La distribution démarre après règlement de cette facture.</Text> : null}
              </View>
            ) : null}

            {!nothingDue ? (
              <View style={styles.block}>
                <Text style={styles.blockTitle}>Réception sur WhatsApp</Text>
                <Text style={styles.blockText}>
                  {showPrices
                    ? 'Vous recevrez votre facture en PDF sur WhatsApp, avec le lien pour la régler. Vous pourrez encore la modifier.'
                    : 'Vous recevrez votre récapitulatif complet en PDF sur ce numéro WhatsApp. Votre distribution démarrera dès sa validation.'}
                </Text>
                <TextInput
                  value={whatsapp}
                  onChangeText={setWhatsapp}
                  placeholder="+221 77 000 00 00"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  style={styles.input}
                  accessibilityLabel="Numéro WhatsApp"
                />
                <Text style={styles.note}>
                  En finalisant, vous acceptez de recevoir ce document INVORA sur WhatsApp.
                </Text>
              </View>
            ) : null}

            {seatingBlock && nothingDue ? <Text style={styles.warn}>{seatingBlock}</Text> : null}
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.title}>✅ {showPrices ? 'Facture envoyée sur WhatsApp' : 'Récapitulatif envoyé sur WhatsApp'}</Text>
            <Text style={styles.hint}>
              {showPrices
                ? `Facture n° ${invoice?.number ?? ''}. La distribution démarre dès que le règlement est confirmé.`
                : `Document n° ${invoice?.number ?? ''}. Votre distribution démarrera dès que votre récapitulatif sera validé.`}
            </Text>
            {invoice ? (
              <View style={styles.block}>
                <Text style={styles.blockTitle}>Contenu</Text>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Invitations</Text>
                  <Text style={styles.metricValue}>{formatCredits(invoice.invitations)}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Agents scanner</Text>
                  <Text style={styles.metricValue}>{formatCredits(invoice.scannerSeats)}</Text>
                </View>
                {invoice.seating ? (
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Plan de salle interactif</Text>
                    <Text style={styles.metricValue}>Activé</Text>
                  </View>
                ) : null}
                {showPrices ? (
                  <View style={styles.metric}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>{formatFcfa(invoice.totalFcfa)}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
            <PressableClean style={styles.secondary} onPress={() => void resend()} disabled={busy} accessibilityRole="button">
              <Text style={styles.secondaryTxt}>Renvoyer sur WhatsApp</Text>
            </PressableClean>
            <PressableClean
              style={styles.secondary}
              onPress={() => {
                if (invoice) {
                  setInvitations(invoice.invitations);
                  setSeats(invoice.scannerSeats);
                  setSeating(invoice.seating);
                  setMessagePack(invoice.messagePack ?? null);
                }
                setEditing(true);
              }}
              disabled={busy}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryTxt}>{showPrices ? 'Modifier ma facture' : 'Modifier mon récapitulatif'}</Text>
            </PressableClean>
            {Platform.OS === 'web' && invoice ? (
              <PressableClean
                style={styles.secondary}
                onPress={() => void Linking.openURL(`https://invoravenue.com/payer/${invoice.token}`)}
                accessibilityRole="link"
              >
                <Text style={styles.secondaryTxt}>Régler maintenant</Text>
              </PressableClean>
            ) : null}
          </ScrollView>
        )}

        <View style={styles.footer}>
          {busy ? (
            <ActivityIndicator color={colors.gold} />
          ) : editing ? (
            <CtaButton
              label={
                nothingDue
                  ? seatingBlock
                    ? 'Distribution en attente'
                    : 'Distribuer'
                  : 'Finaliser et recevoir sur WhatsApp'
              }
              variant="whatsapp"
              onPress={() => void finalize()}
              disabled={loading || preview == null || (nothingDue && Boolean(seatingBlock))}
            />
          ) : (
            <CtaButton
              label={showPrices ? 'J’ai réglé · vérifier' : 'Vérifier la validation'}
              variant="primary"
              onPress={() => void checkValidated()}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  sheet: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  close: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentText },
  body: { gap: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.lg },
  title: { fontFamily: fonts.displaySemiBold, fontSize: 24, letterSpacing: -0.4, color: colors.textPrimary },
  hint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  block: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  blockTitle: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.textPrimary },
  blockText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  metric: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  metricLabel: { flex: 1, fontFamily: fonts.sans, fontSize: 15, color: colors.textSecondary },
  metricLabelStrong: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textPrimary },
  metricValue: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textPrimary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.button,
  },
  stepTxt: { fontFamily: fonts.sansSemiBold, fontSize: 20, color: colors.buttonText },
  stepValue: { minWidth: 48, textAlign: 'center', fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.textPrimary },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.accentText },
  activate: {
    paddingHorizontal: spacing.lg,
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.button,
  },
  activateTxt: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.buttonText },
  packRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  packChip: {
    minWidth: 76,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  packChipOn: { backgroundColor: colors.button, borderColor: colors.button },
  packChipTxt: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  packChipSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  packChipTxtOn: { color: colors.buttonText },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontFamily: fonts.sansMedium,
    fontSize: 16,
    color: colors.textPrimary,
  },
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
  secondary: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryTxt: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  footer: { gap: spacing.sm, paddingTop: spacing.sm },
}));
