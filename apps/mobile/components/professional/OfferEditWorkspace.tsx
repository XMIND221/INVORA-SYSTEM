import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { TicketBenefitsEditor } from '@/components/ticket-hub/TicketBenefitsEditor';
import { TicketSalePeriodEditor } from '@/components/ticket-hub/TicketSalePeriodEditor';
import { feedback } from '@/lib/feedback';
import { invalidateVisitorDiscovery } from '@/lib/visitor-discovery-cache';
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
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  offerId: string;
  /** Si fourni, utilisé directement — saute la résolution "mon établissement". */
  eventId?: string;
  onDeleted?: () => void;
};

export function OfferEditWorkspace({ offerId, eventId: eventIdProp, onDeleted }: Props) {
  useTheme();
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

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      let resolved = eventIdProp ?? null;
      if (!resolved) {
        const app = await professionalApplicationService.myApplication();
        resolved = app?.venueEventId ?? null;
      }
      if (!resolved) {
        setEventId(null);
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
      setError(e instanceof Error ? e.message : "Impossible de charger cette offre.");
    }
  }, [offerId, eventIdProp]);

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

      feedback.success('Offre mise à jour.');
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
        feedback.success('Offre dépubliée — elle n’est plus visible des visiteurs.');
      } else {
        await publishTicketType(eventId, offerId);
        const listing = await ensureProfessionalVenueListed(eventId);
        await invalidateVisitorDiscovery(queryClient);
        if (listing.listed) {
          feedback.success('Offre publiée — visible dans Explorer.');
        } else {
          feedback.info(listing.reason);
        }
      }
      await load();
    } catch (e) {
      feedback.error(formatTicketTypeError(e));
    } finally {
      setPublishing(false);
    }
  }

  function handleDelete() {
    if (!offer || !eventId) return;
    if (offer.soldCount > 0) {
      Alert.alert('Impossible de supprimer', formatTicketTypeError(new Error('cannot_delete_with_sales')));
      return;
    }
    Alert.alert('Supprimer cette offre ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void deleteTicketType(eventId, offerId)
            .then(async () => {
              await invalidateVisitorDiscovery(queryClient);
              feedback.success('Offre supprimée.');
              if (onDeleted) onDeleted();
              else router.replace('/(tabs)/compte/professionnel/etablissement/offres' as never);
            })
            .catch((e) => feedback.error(formatTicketTypeError(e)));
        },
      },
    ]);
  }

  if (offer === undefined && eventId !== null && !error) {
    return <LoadingState message="Chargement de l'offre…" />;
  }

  if (error || !offer) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger cette offre"
        description={error ?? undefined}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <View style={styles.statusRow}>
        <Badge
          label={offer.isActive ? 'Publié — visible des visiteurs' : 'Brouillon — non visible des visiteurs'}
          tone={offer.isActive ? 'success' : 'warning'}
        />
        <Badge
          label={offer.productKind === 'pass' ? 'PASS' : 'BILLET'}
          tone={offer.productKind === 'pass' ? 'accent' : 'neutral'}
        />
      </View>

      <SectionHeader
        eyebrow="Offre"
        title="Informations"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.section}>
        <TextField label="Nom de l'offre" value={name} onChangeText={setName} />
        <TextField
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          style={styles.multiline}
        />
        <TextField
          label="Prix (FCFA — 0 pour gratuit)"
          value={priceText}
          onChangeText={setPriceText}
          keyboardType="number-pad"
        />
        {offer.soldCount > 0 ? (
          <Text style={styles.lockedNote}>
            {offer.soldCount} déjà vendu(s) — le prix ne peut plus être modifié tant qu'il y a des ventes.
          </Text>
        ) : null}
        <PressableClean style={styles.checkboxRow} onPress={() => setUnlimited((v) => !v)} pressedOpacity={0.85}>
          <View style={[styles.checkbox, unlimited && styles.checkboxChecked]}>
            {unlimited ? <InvoraIcon name="checkmark" size={12} color={colors.textOnAccent} /> : null}
          </View>
          <Text style={styles.checkboxText}>Stock illimité</Text>
        </PressableClean>
        {!unlimited ? (
          <TextField
            label={`Quantité disponible (${offer.soldCount} déjà vendus)`}
            value={quantityText}
            onChangeText={setQuantityText}
            keyboardType="number-pad"
          />
        ) : null}
        <TextField
          label="Conditions (optionnel)"
          value={conditions}
          onChangeText={setConditions}
          multiline
          style={styles.multiline}
        />
      </SurfaceCard>

      <SectionHeader
        eyebrow="Vente"
        title="Période"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.section}>
        <TicketSalePeriodEditor
          saleStartsAt={saleStartsAt}
          saleEndsAt={saleEndsAt}
          onChangeStarts={setSaleStartsAt}
          onChangeEnds={setSaleEndsAt}
          embedded
        />
      </SurfaceCard>

      {offer.productKind === 'pass' ? (
        <>
          <SectionHeader
            eyebrow="Pass"
            title="Validité"
            titleVariant="braise"
            monoEyebrow
            style={styles.sectionHead}
          />
          <SurfaceCard elevated style={styles.section}>
            <TicketSalePeriodEditor
              saleStartsAt={validFrom}
              saleEndsAt={validUntil}
              onChangeStarts={setValidFrom}
              onChangeEnds={setValidUntil}
              embedded
              title="Validité du pass"
              startLabel="Valable du"
              endLabel="Valable jusqu'au"
            />
            <TextField
              label="Nombre d'entrées autorisées (optionnel)"
              value={entriesText}
              onChangeText={setEntriesText}
              keyboardType="number-pad"
            />
            <View style={styles.warningBox}>
              <InvoraIcon name="alert-circle" size={16} color={colors.warning} />
              <Text style={styles.warningText}>
                Le nombre d'entrées n'est pas encore vérifié par le scanner — un pass est aujourd'hui marqué
                utilisé dès le premier scan, quel que soit ce nombre.
              </Text>
            </View>
          </SurfaceCard>
        </>
      ) : null}

      <SectionHeader
        eyebrow="Inclus"
        title="Accès"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.section}>
        <TicketBenefitsEditor benefits={benefits} onChange={setBenefits} />
      </SurfaceCard>

      {saveError ? <Text style={styles.error}>{saveError}</Text> : null}
      <CtaButton
        label={saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
        onPress={() => void handleSave()}
        disabled={saving}
        loading={saving}
        variant="secondary"
      />

      <CtaButton
        label={
          publishing
            ? offer.isActive
              ? 'Dépublication…'
              : 'Publication…'
            : offer.isActive
              ? 'Dépublier cette offre'
              : 'Publier cette offre'
        }
        onPress={() => void handlePublishToggle()}
        disabled={publishing}
        loading={publishing}
      />

      <CtaButton label="Supprimer cette offre" variant="danger" onPress={handleDelete} />
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sectionHead: { marginTop: spacing.xs },
  section: { gap: spacing.md },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  lockedNote: { fontFamily: fonts.sans, fontSize: 11, color: colors.textSecondary, marginTop: -4 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkboxText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary },
  warningBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.warning,
    backgroundColor: colors.warningSubtle,
  },
  warningText: { flex: 1, fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textPrimary },
  error: { fontFamily: fonts.sans, fontSize: 12, color: colors.error },
}));
