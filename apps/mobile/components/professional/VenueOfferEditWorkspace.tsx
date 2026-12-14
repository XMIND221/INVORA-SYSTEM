/**
 * Modifier un accès — version sombre et compacte de l'espace établissement.
 * Même logique que OfferEditWorkspace (utilisé côté événements) : chargement,
 * enregistrement, mise en vente / retrait, suppression.
 */
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Modal, Platform, Text, TextInput, View } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { LUX, VenueCard, VenueChip, VenueGuideEmpty, VenueHead, VenueScroll } from '@/components/professional/venue/VenueUi';
import { feedback } from '@/lib/feedback';
import { invalidateVisitorDiscovery } from '@/lib/visitor-discovery-cache';
import { randomUUID } from '@/lib/random-id';
import { formatTicketDateShort } from '@/lib/ticket-type-visuals';
import type { TicketBenefit } from '@/lib/ticket-type-presets';
import { professionalApplicationService } from '@/services/professional-application.service';
import { ensureProfessionalVenueListed } from '@/services/professional-venue.service';
import {
  deleteTicketType,
  formatTicketTypeError,
  getTicketType,
  publishTicketType,
  unpublishTicketType,
  updateTicketType,
  type TicketTypeDetail,
} from '@/services/ticket-types.service';
import { colors, fonts, createThemedStyles } from '@/constants/theme';

const OFFRES = '/(tabs)/compte/professionnel/etablissement/offres';

export function VenueOfferEditWorkspace({ offerId }: { offerId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [offer, setOffer] = useState<TicketTypeDetail | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priceText, setPriceText] = useState('');
  const [unlimited, setUnlimited] = useState(true);
  const [quantityText, setQuantityText] = useState('');
  const [conditions, setConditions] = useState('');
  const [saleStartsAt, setSaleStartsAt] = useState<string | null>(null);
  const [saleEndsAt, setSaleEndsAt] = useState<string | null>(null);
  const [benefits, setBenefits] = useState<TicketBenefit[]>([]);
  const [validFrom, setValidFrom] = useState<string | null>(null);
  const [validUntil, setValidUntil] = useState<string | null>(null);
  const [entriesText, setEntriesText] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      const resolved = app?.venueEventId ?? null;
      if (!resolved) {
        setEventId(null);
        setOffer(null);
        return;
      }
      setEventId(resolved);
      const detail = await getTicketType(resolved, offerId);
      setOffer(detail);
      setName(detail.name);
      setDescription(detail.description ?? '');
      setPriceText(String(detail.priceFcfa));
      setUnlimited(detail.quantity == null);
      setQuantityText(detail.quantity != null ? String(detail.quantity) : '');
      setConditions(detail.conditions ?? '');
      setSaleStartsAt(detail.saleStartsAt);
      setSaleEndsAt(detail.saleEndsAt);
      setBenefits(detail.benefits);
      setValidFrom(detail.validFrom);
      setValidUntil(detail.validUntil);
      setEntriesText(detail.entriesAllowed != null ? String(detail.entriesAllowed) : '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger cet accès.');
    }
  }, [offerId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function handleSave() {
    if (!offer || !eventId) return;
    setSaveError(null);
    setSaving(true);
    try {
      const priceFcfa = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
      const quantity = unlimited ? null : parseInt(quantityText.replace(/\s/g, ''), 10) || 0;
      const entriesAllowed = entriesText.trim() ? parseInt(entriesText.replace(/\s/g, ''), 10) || null : null;
      await updateTicketType(eventId, offerId, {
        name: name.trim(),
        description: description.trim(),
        priceFcfa,
        quantity,
        conditions: conditions.trim() || null,
        saleStartsAt,
        saleEndsAt,
        benefits,
        validFrom: offer.productKind === 'pass' ? validFrom : null,
        validUntil: offer.productKind === 'pass' ? validUntil : null,
        entriesAllowed: offer.productKind === 'pass' ? entriesAllowed : null,
      });
      feedback.success('Accès mis à jour.');
      if (offer.isActive) await invalidateVisitorDiscovery(queryClient);
      await load();
    } catch (e) {
      setSaveError(formatTicketTypeError(e));
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishToggle() {
    if (!offer || !eventId) return;
    setPublishing(true);
    try {
      if (offer.isActive) {
        await unpublishTicketType(eventId, offerId);
        await invalidateVisitorDiscovery(queryClient);
        feedback.success('Accès retiré de la vente.');
      } else {
        await publishTicketType(eventId, offerId);
        const listing = await ensureProfessionalVenueListed(eventId);
        await invalidateVisitorDiscovery(queryClient);
        if (listing.listed) feedback.success('Accès en vente — visible dans Explorer.');
        else feedback.info(listing.reason);
      }
      await load();
    } catch (e) {
      feedback.error(formatTicketTypeError(e));
    } finally {
      setPublishing(false);
    }
  }

  function doDelete() {
    if (!eventId) return;
    void deleteTicketType(eventId, offerId)
      .then(async () => {
        await invalidateVisitorDiscovery(queryClient);
        feedback.success('Accès supprimé.');
        router.replace(OFFRES as never);
      })
      .catch((e) => feedback.error(formatTicketTypeError(e)));
  }

  function handleDelete() {
    if (!offer || !eventId) return;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Supprimer cet accès ? Cette action est définitive.')) doDelete();
      return;
    }
    Alert.alert('Supprimer cet accès ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: doDelete },
    ]);
  }

  if (offer === undefined && !error) {
    return <LoadingState message="Chargement de l’accès…" />;
  }

  if (error || !offer) {
    return (
      <VenueScroll>
        <VenueGuideEmpty
          icon="alert-circle-outline"
          title={eventId === null ? 'Aucun établissement' : 'Accès introuvable'}
          hint={error ?? 'Cet accès n’existe plus ou n’est pas à vous.'}
        >
          <VenueChip label="Réessayer" icon="refresh" onPress={() => void load()} />
        </VenueGuideEmpty>
      </VenueScroll>
    );
  }

  const sold = offer.soldCount;
  const isPass = offer.productKind === 'pass';
  const price = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
  const optionsCount =
    (saleStartsAt || saleEndsAt ? 1 : 0) +
    (conditions.trim() ? 1 : 0) +
    (benefits.length ? 1 : 0) +
    (isPass && (validFrom || validUntil || entriesText.trim()) ? 1 : 0);

  return (
    <View style={styles.root}>
      <VenueScroll>
        <VenueHead
          kicker={isPass ? 'PASS' : 'ACCÈS'}
          title={name.trim() || 'Accès sans nom'}
          meta={`${sold} vendu${sold > 1 ? 's' : ''}${offer.quantity != null ? ` sur ${offer.quantity}` : ''}`}
          status={offer.isActive ? { label: 'EN VENTE', tone: 'ok' } : { label: 'BROUILLON', tone: 'wait' }}
        />

        <VenueCard kicker="L’ESSENTIEL">
          <Field label="Nom">
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ex. Accès adulte"
              placeholderTextColor={LUX.faint}
            />
          </Field>
          <View style={styles.pair}>
            <Field label="Prix" flex>
              <TextInput
                style={[styles.input, styles.mono, sold > 0 && styles.locked]}
                value={priceText}
                onChangeText={(v) => setPriceText(v.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                editable={sold === 0}
                placeholder="0"
                placeholderTextColor={LUX.faint}
              />
              <Text style={styles.unit}>{price === 0 ? 'Gratuit' : 'F'}</Text>
            </Field>
            <Field label="Stock" flex>
              {unlimited ? (
                <PressableClean style={styles.fill} onPress={() => setUnlimited(false)} accessibilityLabel="Limiter le stock">
                  <Text style={styles.unlimited}>Illimité</Text>
                </PressableClean>
              ) : (
                <TextInput
                  style={[styles.input, styles.mono]}
                  value={quantityText}
                  onChangeText={(v) => setQuantityText(v.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={LUX.faint}
                />
              )}
              <PressableClean onPress={() => setUnlimited((v) => !v)} hitSlop={8} accessibilityLabel="Stock illimité">
                <InvoraIon name="infinite" size={15} color={unlimited ? LUX.gold : LUX.muted} />
              </PressableClean>
            </Field>
          </View>
          {sold > 0 ? <Text style={styles.note}>Prix bloqué : cet accès a déjà été vendu.</Text> : null}
          <Field label="Description" optional>
            <TextInput
              style={[styles.input, styles.multi]}
              value={description}
              onChangeText={setDescription}
              multiline
              placeholder="Ce que le visiteur doit savoir"
              placeholderTextColor={LUX.faint}
            />
          </Field>
        </VenueCard>

        <PressableClean style={styles.moreHead} onPress={() => setMoreOpen((v) => !v)} accessibilityRole="button">
          <InvoraIon name="options-outline" size={16} color={LUX.gold} />
          <Text style={styles.moreTxt}>Plus d’options</Text>
          {optionsCount > 0 ? <Text style={styles.moreCount}>{optionsCount} réglée{optionsCount > 1 ? 's' : ''}</Text> : null}
          <InvoraIon name={moreOpen ? 'chevron-up' : 'chevron-down'} size={16} color={LUX.muted} />
        </PressableClean>

        {moreOpen ? (
          <>
            <VenueCard kicker="PÉRIODE DE VENTE">
              <View style={styles.pair}>
                <DateBox label="Début" value={saleStartsAt} onChange={setSaleStartsAt} />
                <DateBox label="Fin" value={saleEndsAt} onChange={setSaleEndsAt} />
              </View>
              <Text style={styles.note}>Vide = en vente tout le temps.</Text>
            </VenueCard>

            {isPass ? (
              <VenueCard kicker="VALIDITÉ DU PASS">
                <View style={styles.pair}>
                  <DateBox label="Valable du" value={validFrom} onChange={setValidFrom} />
                  <DateBox label="Jusqu’au" value={validUntil} onChange={setValidUntil} />
                </View>
                <Field label="Entrées autorisées" optional>
                  <TextInput
                    style={[styles.input, styles.mono]}
                    value={entriesText}
                    onChangeText={(v) => setEntriesText(v.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    placeholder="Illimité"
                    placeholderTextColor={LUX.faint}
                  />
                </Field>
                <Text style={styles.note}>
                  Pour l’instant, le scanner valide un pass dès le premier passage, quel que soit ce nombre.
                </Text>
              </VenueCard>
            ) : null}

            <VenueCard kicker="INCLUS">
              {benefits.map((b) => (
                <View key={b.id} style={styles.benefit}>
                  <PressableClean
                    onPress={() => setBenefits((l) => l.map((x) => (x.id === b.id ? { ...x, included: !x.included } : x)))}
                    hitSlop={6}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: b.included }}
                  >
                    <InvoraIon
                      name={b.included ? 'checkmark-circle' : 'ellipse-outline'}
                      size={20}
                      color={b.included ? LUX.ok : LUX.muted}
                    />
                  </PressableClean>
                  <TextInput
                    style={[styles.benefitInput, !b.included && styles.off]}
                    value={b.label}
                    onChangeText={(label) => setBenefits((l) => l.map((x) => (x.id === b.id ? { ...x, label } : x)))}
                    placeholder="Ex. Visite guidée"
                    placeholderTextColor={LUX.faint}
                  />
                  <PressableClean
                    onPress={() => setBenefits((l) => l.filter((x) => x.id !== b.id))}
                    hitSlop={8}
                    accessibilityLabel="Retirer"
                  >
                    <InvoraIon name="close" size={15} color={LUX.muted} />
                  </PressableClean>
                </View>
              ))}
              <VenueChip
                label="Ajouter un élément inclus"
                icon="add"
                onPress={() => setBenefits((l) => [...l, { id: randomUUID(), label: '', included: true }])}
              />
            </VenueCard>

            <VenueCard kicker="CONDITIONS">
              <TextInput
                style={[styles.input, styles.multi, styles.boxed]}
                value={conditions}
                onChangeText={setConditions}
                multiline
                placeholder="Ex. Pièce d’identité demandée à l’entrée"
                placeholderTextColor={LUX.faint}
              />
            </VenueCard>
          </>
        ) : null}

        {saveError ? <Text style={styles.error}>{saveError}</Text> : null}

        {sold === 0 ? (
          <PressableClean style={styles.delete} onPress={handleDelete} accessibilityRole="button">
            <InvoraIon name="trash-outline" size={14} color={LUX.error} />
            <Text style={styles.deleteTxt}>Supprimer cet accès</Text>
          </PressableClean>
        ) : null}
      </VenueScroll>

      <View style={styles.footer}>
        <PressableClean
          style={styles.btnGhost}
          onPress={() => void handleSave()}
          disabled={saving}
          pressedOpacity={0.88}
          accessibilityRole="button"
        >
          <Text style={styles.btnGhostTxt}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Text>
        </PressableClean>
        <PressableClean
          style={[styles.btnMain, offer.isActive && styles.btnStop]}
          onPress={() => void handlePublishToggle()}
          disabled={publishing}
          pressedOpacity={0.88}
          accessibilityRole="button"
        >
          <Text style={[styles.btnMainTxt, offer.isActive && styles.btnStopTxt]}>
            {publishing ? '…' : offer.isActive ? 'Retirer de la vente' : 'Mettre en vente'}
          </Text>
        </PressableClean>
      </View>
    </View>
  );
}

function Field({
  label,
  optional,
  flex,
  children,
}: {
  label: string;
  optional?: boolean;
  flex?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.field, flex && styles.flex1]}>
      <Text style={styles.label}>
        {label.toUpperCase()}
        {optional ? <Text style={styles.optional}>  · facultatif</Text> : null}
      </Text>
      <View style={styles.box}>{children}</View>
    </View>
  );
}

function toIso(date: Date): string {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}

/** Champ date sombre : sélecteur natif (iOS/Android), saisie AAAA-MM-JJ sur le web. */
function DateBox({ label, value, onChange }: { label: string; value: string | null; onChange: (v: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState<Date>(value ? new Date(value) : new Date());
  const [webText, setWebText] = useState(value ? value.slice(0, 10) : '');

  if (Platform.OS === 'web') {
    return (
      <Field label={label} flex>
        <TextInput
          style={[styles.input, styles.mono]}
          value={webText}
          onChangeText={(t) => {
            setWebText(t);
            if (!t.trim()) onChange(null);
            else if (/^\d{4}-\d{2}-\d{2}$/.test(t)) {
              const d = new Date(`${t}T12:00:00`);
              if (!Number.isNaN(d.getTime())) onChange(toIso(d));
            }
          }}
          placeholder="AAAA-MM-JJ"
          placeholderTextColor={LUX.faint}
        />
      </Field>
    );
  }

  function onPick(event: DateTimePickerEvent, date?: Date) {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'dismissed' || !date) return;
    setTemp(date);
    if (Platform.OS === 'android') onChange(toIso(date));
  }

  return (
    <Field label={label} flex>
      <PressableClean style={styles.fill} onPress={() => setOpen(true)}>
        <Text style={[styles.dateTxt, !value && styles.faintTxt]}>{value ? formatTicketDateShort(value) : 'Choisir'}</Text>
      </PressableClean>
      {value ? (
        <PressableClean onPress={() => onChange(null)} hitSlop={8} accessibilityLabel="Effacer la date">
          <InvoraIon name="close" size={14} color={LUX.muted} />
        </PressableClean>
      ) : null}
      {open && Platform.OS === 'ios' ? (
        <Modal transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              <DateTimePicker value={temp} mode="date" display="spinner" onChange={onPick} themeVariant="dark" />
              <View style={styles.modalActions}>
                <PressableClean onPress={() => setOpen(false)}>
                  <Text style={styles.modalBtn}>Annuler</Text>
                </PressableClean>
                <PressableClean
                  onPress={() => {
                    onChange(toIso(temp));
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.modalBtn, styles.modalOk]}>OK</Text>
                </PressableClean>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
      {open && Platform.OS === 'android' ? (
        <DateTimePicker value={temp} mode="date" display="default" onChange={onPick} />
      ) : null}
    </Field>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1 },
  flex1: { flex: 1 },
  pair: { flexDirection: 'row', gap: 8 },
  field: { gap: 5 },
  label: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 1.2, color: LUX.gold },
  optional: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 0, color: LUX.muted },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: 11,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 14, color: LUX.ivory, paddingVertical: 9 },
  mono: { fontFamily: fonts.monoSemiBold },
  multi: { minHeight: 60, textAlignVertical: 'top' },
  boxed: {
    paddingHorizontal: 10,
    borderRadius: 11,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  locked: { color: LUX.muted },
  unit: { fontFamily: fonts.sans, fontSize: 11.5, color: LUX.muted },
  fill: { flex: 1, paddingVertical: 10 },
  unlimited: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: LUX.gold },
  dateTxt: { fontFamily: fonts.monoSemiBold, fontSize: 13, color: LUX.ivory },
  faintTxt: { color: LUX.faint, fontFamily: fonts.sans },
  note: { fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 16, color: LUX.muted },
  moreHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  moreTxt: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory },
  moreCount: { fontFamily: fonts.sans, fontSize: 11.5, color: LUX.gold },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  benefitInput: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13.5,
    color: LUX.ivory,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  off: { color: LUX.muted, textDecorationLine: 'line-through' },
  error: { fontFamily: fonts.sans, fontSize: 12.5, color: LUX.error },
  delete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  deleteTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: LUX.error },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  btnGhost: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhostTxt: { fontFamily: fonts.sansBold, fontSize: 13.5, color: LUX.ivory },
  btnMain: {
    flex: 1.3,
    height: 46,
    borderRadius: 14,
    backgroundColor: LUX.goldBright,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnMainTxt: { fontFamily: fonts.sansBold, fontSize: 13.5, color: LUX.onGold },
  btnStop: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.error },
  btnStopTxt: { color: LUX.error },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim },
  modalSheet: { backgroundColor: LUX.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  modalBtn: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: LUX.muted, padding: 8 },
  modalOk: { color: LUX.gold },
}));
