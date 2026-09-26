import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { BackHandler, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import {
  OfficialAccessPass,
  type OfficialAccessPassSize,
} from '@/components/access-identity/OfficialAccessPass';
import { VenueVisitorPass, VENUE_PASS_WIDTH } from '@/components/venue-visitor-pass/VenueVisitorPass';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { TicketBenefitsEditor } from '@/components/ticket-hub/TicketBenefitsEditor';
import { TicketSalePeriodEditor } from '@/components/ticket-hub/TicketSalePeriodEditor';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { invalidateVisitorDiscovery } from '@/lib/visitor-discovery-cache';
import {
  accessPassLiveFromPublishedOffer,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import { venueOfferCatalog, venueVisitorLiveFromPublishedOffer } from '@/lib/venue-visitor-pass';
import { suggestedFirstOffer } from '@/lib/venue-readiness-playbook';
import { peopleOnVenueTicketLabel } from '@/lib/buyer-identity';
import type { EstablishmentType } from '@/types/professional-application';
import { feedback } from '@/lib/feedback';
import { formatFcfa } from '@/lib/format-fcfa';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import type { TicketBenefit } from '@/lib/ticket-type-presets';
import { getOrganizerEventById } from '@/services/events.service';
import { professionalApplicationService } from '@/services/professional-application.service';
import { ensureProfessionalVenueListed } from '@/services/professional-venue.service';
import { createTicketType, type ProductKind } from '@/services/ticket-types.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const VENUE_STEPS = ['Informations', 'Vente', 'Détails', 'Récapitulatif'] as const;
const EVENT_STEPS = ['Type', 'Informations', 'Vente', 'Détails', 'Récapitulatif'] as const;

type Props = {
  /** Si fourni, utilisé directement — saute la résolution "mon établissement". */
  eventId?: string;
  onDone?: () => void;
  /**
   * `venue` — billet d’entrée du lieu uniquement (plusieurs accès personnalisables).
   * `event` — billet ou pass (événements classiques).
   */
  variant?: 'venue' | 'event';
};

export type OfferCreateFormHandle = {
  handleBack: () => boolean;
};

export const OfferCreateForm = forwardRef<OfferCreateFormHandle, Props>(function OfferCreateForm(
  { eventId: eventIdProp, onDone, variant = 'event' },
  ref,
) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setExperience } = useInvoraExperience();
  const { user } = useAuth();
  const { width: winW } = useWindowDimensions();
  const isVenue = variant === 'venue';
  const STEPS = isVenue ? VENUE_STEPS : EVENT_STEPS;
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [hostTitle, setHostTitle] = useState('');
  const [hostPlace, setHostPlace] = useState('');
  const [hostCover, setHostCover] = useState<string | null>(null);
  const [hostLogo, setHostLogo] = useState<string | null>(null);
  const [hostPhone, setHostPhone] = useState<string | null>(null);
  const [hostEmail, setHostEmail] = useState<string | null>(null);
  const [hostWebsite, setHostWebsite] = useState<string | null>(null);
  const [establishmentType, setEstablishmentType] = useState<EstablishmentType | null>(
    isVenue ? null : 'autre',
  );
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [published, setPublished] = useState(false);
  const [visitorListed, setVisitorListed] = useState(false);
  const [visitorListGap, setVisitorListGap] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<'draft' | 'publish' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [productKind, setProductKind] = useState<ProductKind>('billet');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priceText, setPriceText] = useState('');
  const [unlimited, setUnlimited] = useState(variant !== 'venue');
  const [quantityText, setQuantityText] = useState('');
  const [conditions, setConditions] = useState('');
  const [saleStartsAt, setSaleStartsAt] = useState<string | null>(null);
  const [saleEndsAt, setSaleEndsAt] = useState<string | null>(null);
  const [benefits, setBenefits] = useState<TicketBenefit[]>([]);
  const [validFrom, setValidFrom] = useState<string | null>(null);
  const [validUntil, setValidUntil] = useState<string | null>(null);
  const [entriesText, setEntriesText] = useState('');

  const priceFcfa = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
  const quantity = unlimited ? null : parseInt(quantityText.replace(/\s/g, ''), 10) || 0;
  const entriesAllowed = entriesText.trim() ? parseInt(entriesText.replace(/\s/g, ''), 10) || null : null;

  const infoStep = isVenue ? 0 : 1;
  const saleStep = isVenue ? 1 : 2;
  const detailsStep = isVenue ? 2 : 3;
  const recapStep = isVenue ? 3 : 4;
  const passSize: OfficialAccessPassSize = winW < 360 ? 'sm' : 'md';
  const venuePassSize = winW < 380 ? 'sm' : 'md';
  const priceLabel = priceFcfa === 0 ? 'Gratuit' : formatFcfa(priceFcfa);
  const recapVenueLive = venueVisitorLiveFromPublishedOffer({
    establishmentType: establishmentType ?? 'autre',
    venueName: hostTitle || 'Établissement',
    coverUri: hostCover,
    venueLogoUri: hostLogo,
    offerName: name.trim() || 'Accès d’entrée',
    location: hostPlace,
    phone: hostPhone,
    email: hostEmail,
    website: hostWebsite,
    priceLabel,
    holderName: 'Visiteur',
    dateAt: validFrom || saleStartsAt,
    peopleLabel: peopleOnVenueTicketLabel(1, name.trim() || 'Accès d’entrée'),
  });
  const recapEventLive = accessPassLiveFromPublishedOffer({
    hostTitle: hostTitle || 'Événement',
    offerName: name.trim() || (productKind === 'pass' ? 'Pass' : 'Billet'),
    location: hostPlace,
    priceLabel,
    kind: isVenue ? 'billet' : productKind,
  });

  const canContinue = (() => {
    if (step === infoStep) return name.trim().length > 1 && (unlimited || quantity! > 0);
    return true;
  })();

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      async function resolveHost(id: string) {
        if (!user?.id) return;
        try {
          const ev = await getOrganizerEventById(user.id, id);
          if (cancelled || !ev) return;
          setHostTitle(ev.title ?? '');
          setHostPlace((ev.locationAddress || ev.location || '').trim());
          setHostCover(ev.coverUrl ?? null);
        } catch {
          /* aperçu : titre optionnel */
        }
      }
      if (eventIdProp) {
        setEventId(eventIdProp);
        void resolveHost(eventIdProp);
        if (isVenue) {
          void professionalApplicationService
            .myApplication()
            .then((app) => {
              if (cancelled) return;
              setEstablishmentType(app?.establishmentType ?? 'autre');
              setHostLogo(app?.logoUrl ?? null);
              const hint = suggestedFirstOffer(app?.establishmentType ?? 'autre');
              setConditions((prev) => prev.trim() || hint.conditions);
              setName((prev) => prev.trim() || hint.name);
              setHostPhone(app?.phone ?? null);
              setHostEmail(app?.email ?? null);
              setHostWebsite(app?.website ?? null);
            })
            .catch(() => {
              if (!cancelled) setEstablishmentType('autre');
            });
        }
        return () => {
          cancelled = true;
        };
      }
      void professionalApplicationService
        .myApplication()
        .then((app) => {
          const id = app?.venueEventId ?? null;
          setEventId(id);
          setEstablishmentType(app?.establishmentType ?? 'autre');
          setHostLogo(app?.logoUrl ?? null);
          setHostPhone(app?.phone ?? null);
          setHostEmail(app?.email ?? null);
          setHostWebsite(app?.website ?? null);
          if (isVenue && app?.establishmentType) {
            const hint = suggestedFirstOffer(app.establishmentType);
            setConditions((prev) => prev.trim() || hint.conditions);
            setName((prev) => prev.trim() || hint.name);
          }
          if (id) void resolveHost(id);
        })
        .catch((e) => {
          if (!cancelled) setEstablishmentType('autre');
          setResolveError(
            e instanceof Error ? e.message : 'Impossible de charger votre établissement.',
          );
        });
      return () => {
        cancelled = true;
      };
    }, [eventIdProp, user?.id, isVenue]),
  );

  const handleBack = useCallback(() => {
    if (published) {
      setPublished(false);
      return true;
    }
    if (step > 0) {
      setStep((s) => s - 1);
      return true;
    }
    return false;
  }, [published, step]);

  useImperativeHandle(ref, () => ({ handleBack }), [handleBack]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => handleBack());
      return () => sub.remove();
    }, [handleBack]),
  );

  function leave() {
    if (onDone) onDone();
    else router.replace('/(tabs)/compte/professionnel/etablissement/offres' as never);
  }

  function openVisitorVitrine() {
    if (!eventId) return;
    void setExperience('visiteur', { navigate: false }).finally(() => {
      router.push({
        pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
        params: { eventId, title: hostTitle || name.trim() || 'Établissement' },
      } as never);
    });
  }

  function openVenuePublish() {
    router.push('/(tabs)/compte/professionnel/etablissement/modifier' as never);
  }

  function startAnother() {
    setPublished(false);
    setVisitorListed(false);
    setVisitorListGap(null);
    setStep(0);
    setName('');
    setDescription('');
    setPriceText('');
    setUnlimited(!isVenue);
    setQuantityText('');
    setConditions('');
    setSaleStartsAt(null);
    setSaleEndsAt(null);
    setBenefits([]);
    setValidFrom(null);
    setValidUntil(null);
    setEntriesText('');
    setError(null);
    setSubmitting(null);
  }

  async function handleSubmit(publish: boolean) {
    if (!eventId) return;
    setError(null);
    setSubmitting(publish ? 'publish' : 'draft');
    const kind: ProductKind = isVenue ? 'billet' : productKind;
    try {
      await createTicketType({
        eventId,
        code: `custom_${Date.now().toString(36)}`,
        name: name.trim(),
        description: description.trim() || undefined,
        priceFcfa,
        quantity,
        conditions: conditions.trim() || undefined,
        saleStartsAt,
        saleEndsAt,
        benefits,
        productKind: kind,
        validFrom: kind === 'pass' ? validFrom : undefined,
        validUntil: kind === 'pass' ? validUntil : undefined,
        entriesAllowed: kind === 'pass' ? entriesAllowed : undefined,
        isActive: publish,
      });

      let listed = !isVenue;
      let listGap: string | null = null;
      if (publish && isVenue) {
        const listing = await ensureProfessionalVenueListed(eventId);
        listed = listing.listed;
        listGap = listing.listed ? null : listing.reason;
      }
      if (publish) {
        await invalidateVisitorDiscovery(queryClient);
      }

      setVisitorListed(listed);
      setVisitorListGap(listGap);

      feedback.success(
        publish
          ? isVenue
            ? listed
              ? 'Accès publié — visible dans Explorer.'
              : 'Accès enregistré. L’établissement n’est pas encore visible des visiteurs.'
            : 'Offre publiée.'
          : isVenue
            ? 'Accès enregistré en brouillon.'
            : 'Offre enregistrée en brouillon.',
      );
      if (publish) {
        setPublished(true);
        setSubmitting(null);
        return;
      }
      leave();
    } catch (e) {
      setError(getSupabaseMessage(e) || "L'offre n'a pas pu être enregistrée.");
      setSubmitting(null);
    }
  }

  if ((eventId === undefined || (isVenue && establishmentType == null)) && !resolveError) {
    return <LoadingState message="Chargement de votre établissement…" />;
  }

  if (resolveError || eventId === null) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Aucun établissement"
        description={
          resolveError ??
          "Créez d'abord votre établissement pour proposer des accès d'entrée."
        }
      />
    );
  }

  if (published) {
    if (isVenue) {
      return (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.previewBody}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          <SectionHeader
            eyebrow="Publié"
            title="Aperçu de l’accès"
            titleVariant="braise"
            monoEyebrow
            style={styles.stepHead}
          />
          <Text style={styles.previewHint}>
            Ticket de votre établissement (teinte + motif du type). Touchez le ticket pour le verso.
            Ce QR d’aperçu n’est pas un billet réel.
          </Text>
          {visitorListed ? (
            <Text style={styles.previewHint}>
              En vente sur la vitrine : Accueil visiteur → Explorer → votre établissement.
            </Text>
          ) : visitorListGap ? (
            <Text style={styles.error}>{visitorListGap}</Text>
          ) : null}
          <View style={styles.previewStage}>
            <VenueVisitorPass live={recapVenueLive} size={venuePassSize} />
          </View>
          <Text style={styles.previewMeta} numberOfLines={2}>
            {name.trim()} · {priceLabel}
          </Text>
          {visitorListed ? (
            <CtaButton label="Voir dans l’espace visiteur" onPress={openVisitorVitrine} />
          ) : (
            <CtaButton label="Publier l’établissement" onPress={openVenuePublish} />
          )}
          <CtaButton
            label="Retour"
            variant="secondary"
            onPress={() => setPublished(false)}
          />
          <CtaButton label="Voir mes accès" onPress={leave} />
          <CtaButton
            label="Créer un autre accès"
            variant="secondary"
            onPress={startAnother}
            style={styles.previewAnother}
          />
        </ScrollView>
      );
    }
    const passType = accessPassTypeFromLabel(name);
    return (
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.previewBody}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader
          eyebrow="Publié"
          title="Aperçu de l’accès"
          titleVariant="braise"
          monoEyebrow
          style={styles.stepHead}
        />
        <Text style={styles.previewHint}>
          Voici la carte que le visiteur recevra après l’achat. Le QR de cet aperçu n’est pas un
          billet réel.
        </Text>
        <View style={styles.previewStage}>
          <OfficialAccessPass type={passType} live={recapEventLive} size={passSize} />
          <Text style={styles.previewMeta} numberOfLines={2}>
            {name.trim()} · {priceLabel}
          </Text>
        </View>
        <CtaButton
          label="Retour"
          variant="secondary"
          onPress={() => setPublished(false)}
        />
        <CtaButton
          label={isVenue ? 'Voir mes accès' : 'Voir les billets'}
          onPress={leave}
        />
        <CtaButton
          label={isVenue ? 'Créer un autre accès' : 'Créer un autre'}
          variant="secondary"
          onPress={startAnother}
          style={styles.previewAnother}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
    >
      <SectionHeader
        eyebrow={`Étape ${step + 1}/${STEPS.length}`}
        title={STEPS[step]}
        titleVariant="braise"
        monoEyebrow
        style={styles.stepHead}
      />

      {!isVenue && step === 0 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <Text style={styles.helpText}>
            Un billet donne accès une fois. Un pass peut donner accès plusieurs fois, sur une période
            définie.
          </Text>
          <PressableClean
            style={[styles.typeCard, productKind === 'billet' && styles.typeCardActive]}
            onPress={() => setProductKind('billet')}
            pressedOpacity={0.9}
          >
            <InvoraIcon name="ticket" size={20} color={colors.textPrimary} />
            <View style={styles.typeCardText}>
              <Text style={styles.typeCardTitle}>Billet</Text>
              <Text style={styles.typeCardDesc}>Accès individuel, une seule utilisation</Text>
            </View>
          </PressableClean>
          <PressableClean
            style={[styles.typeCard, productKind === 'pass' && styles.typeCardActive]}
            onPress={() => setProductKind('pass')}
            pressedOpacity={0.9}
          >
            <InvoraIcon name="checkmark-done" size={20} color={colors.textPrimary} />
            <View style={styles.typeCardText}>
              <Text style={styles.typeCardTitle}>Pass</Text>
              <Text style={styles.typeCardDesc}>Accès sur une période, avec conditions de validité</Text>
            </View>
          </PressableClean>
        </SurfaceCard>
      ) : null}

      {step === infoStep ? (
        <SurfaceCard elevated style={styles.stepGap}>
          {isVenue ? (
            <Text style={styles.helpText}>
              Accès visiteur de votre lieu (pas un badge équipe). Décrivez ce que l’acheteur reçoit ;
              le reste (suppléments, tickets manèges…) se règle sur place — complétez la section
              « Accès INVORA » dans votre vitrine si ce n’est pas fait.
            </Text>
          ) : null}
          <TextField
            label={isVenue ? "Nom de l'accès" : "Nom de l'offre"}
            value={name}
            onChangeText={setName}
            placeholder={
              isVenue
                ? 'Ex. Laissez-passer nocturne…'
                : productKind === 'pass'
                  ? 'Ex. Pass 7 jours'
                  : 'Ex. Billet adulte'
            }
          />
          {isVenue ? (
            <View style={styles.suggestRow}>
              {venueOfferCatalog(establishmentType ?? 'autre').map((opt) => (
                <PressableClean
                  key={opt.code}
                  style={[styles.suggestChip, name === opt.label && styles.suggestChipOn]}
                  onPress={() => setName(opt.label)}
                  pressedOpacity={0.9}
                >
                  <Text
                    style={[styles.suggestTxt, name === opt.label && styles.suggestTxtOn]}
                    numberOfLines={1}
                  >
                    {opt.label}
                  </Text>
                </PressableClean>
              ))}
            </View>
          ) : null}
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
            placeholder="0"
          />
          <PressableClean
            style={styles.checkboxRow}
            onPress={() => setUnlimited((v) => !v)}
            pressedOpacity={0.85}
          >
            <View style={[styles.checkbox, unlimited && styles.checkboxChecked]}>
              {unlimited ? <InvoraIcon name="checkmark" size={12} color={colors.textOnAccent} /> : null}
            </View>
            <Text style={styles.checkboxText}>Stock illimité (pas de plafond de cartes)</Text>
          </PressableClean>
          {!unlimited ? (
            <TextField
              label={isVenue ? 'Nombre de cartes en vente' : 'Quantité disponible'}
              value={quantityText}
              onChangeText={setQuantityText}
              keyboardType="number-pad"
              placeholder="Ex. 100"
            />
          ) : null}
          <TextField
            label="Conditions (optionnel)"
            value={conditions}
            onChangeText={setConditions}
            multiline
            style={styles.multiline}
            placeholder="Ex. Pièce d'identité requise, tarif réduit sur justificatif…"
          />
        </SurfaceCard>
      ) : null}

      {step === saleStep ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <Text style={styles.helpText}>
            Facultatif — laissez vide pour une vente ouverte dès la publication, sans date de fin.
          </Text>
          <TicketSalePeriodEditor
            saleStartsAt={saleStartsAt}
            saleEndsAt={saleEndsAt}
            onChangeStarts={setSaleStartsAt}
            onChangeEnds={setSaleEndsAt}
            embedded
          />
        </SurfaceCard>
      ) : null}

      {step === detailsStep ? (
        <SurfaceCard elevated style={styles.stepGap}>
          {isVenue ? (
            <Text style={styles.helpText}>
              Facultatif — précisez ce que le visiteur voit comme inclus avec ce billet (ex. Entrée,
              Vestiaire). Ce n’est pas un nouveau tarif : pour un autre prix, créez un autre accès.
            </Text>
          ) : null}
          {!isVenue && productKind === 'pass' ? (
            <>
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
                placeholder="Laisser vide = une seule entrée"
              />
              <View style={styles.warningBox}>
                <InvoraIcon name="alert-circle" size={16} color={colors.warning} />
                <Text style={styles.warningText}>
                  Chaque passage consomme une entrée (entries_allowed → max_entries → entry_count). Le
                  billet n&apos;est marqué utilisé qu&apos;à l&apos;épuisement des entrées.
                </Text>
              </View>
            </>
          ) : null}
          <TicketBenefitsEditor
            benefits={benefits}
            onChange={setBenefits}
            title={isVenue ? 'Inclus avec ce billet' : 'Accès inclus'}
            addLabel={isVenue ? 'Ajouter un détail' : 'Ajouter un accès'}
            hint={
              isVenue
                ? 'Appuyez sur « Ajouter un détail », puis écrivez dans le champ texte (ex. Entrée, Vestiaire).'
                : 'Chaque ligne est un champ texte modifiable.'
            }
          />
        </SurfaceCard>
      ) : null}

      {step === recapStep ? (
        <View style={styles.stepGap}>
          <Text style={styles.helpText}>
            {isVenue
              ? 'Aperçu du ticket visiteur pour ce lieu. Touchez pour le verso.'
              : 'Aperçu de l’accès avant publication.'}
          </Text>
          {isVenue ? (
            <View style={styles.previewStage}>
            <VenueVisitorPass live={recapVenueLive} size={venuePassSize} />
          </View>
          ) : (
            <View style={styles.previewStage}>
              <OfficialAccessPass
                type={accessPassTypeFromLabel(name)}
                live={recapEventLive}
                size={passSize}
              />
            </View>
          )}
          <SurfaceCard elevated style={styles.summaryCard}>
            <Text style={styles.summaryKind}>
              {isVenue ? 'ACCÈS D’ENTRÉE' : productKind === 'pass' ? 'PASS' : 'BILLET'}
            </Text>
            <Text style={styles.summaryName}>{name || '—'}</Text>
            <Text style={styles.summaryLine}>
              <Text style={styles.summaryPrice}>
                {priceFcfa === 0 ? 'Gratuit' : formatFcfa(priceFcfa)}
              </Text>
              {' · '}
              {unlimited ? 'Stock illimité' : `${quantity ?? 0} disponibles`}
            </Text>
            {saleStartsAt || saleEndsAt ? (
              <Text style={styles.summaryLine}>
                Vente {saleStartsAt ? `du ${new Date(saleStartsAt).toLocaleDateString('fr-FR')} ` : ''}
                {saleEndsAt ? `au ${new Date(saleEndsAt).toLocaleDateString('fr-FR')}` : ''}
              </Text>
            ) : null}
            {!isVenue && productKind === 'pass' && (validFrom || validUntil) ? (
              <Text style={styles.summaryLine}>
                Valable {validFrom ? `du ${new Date(validFrom).toLocaleDateString('fr-FR')} ` : ''}
                {validUntil ? `au ${new Date(validUntil).toLocaleDateString('fr-FR')}` : ''}
              </Text>
            ) : null}
            {benefits.length > 0 ? (
              <Text style={styles.summaryLine}>{benefits.length} détail(s) inclus</Text>
            ) : null}
          </SurfaceCard>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      ) : null}

      <View style={styles.footer}>
        {step > 0 ? (
          <CtaButton
            label="Retour"
            variant="secondary"
            onPress={() => setStep((s) => s - 1)}
          />
        ) : null}
        {step < STEPS.length - 1 ? (
          <CtaButton
            label="Continuer"
            onPress={() => setStep((s) => s + 1)}
            disabled={!canContinue}
            style={styles.grow}
          />
        ) : (
          <View style={styles.grow}>
            <CtaButton
              label={submitting === 'draft' ? 'Enregistrement…' : 'Enregistrer le brouillon'}
              onPress={() => void handleSubmit(false)}
              disabled={submitting !== null}
              loading={submitting === 'draft'}
              variant="secondary"
              style={styles.publishGap}
            />
            <CtaButton
              label={submitting === 'publish' ? 'Publication…' : 'Publier'}
              onPress={() => void handleSubmit(true)}
              disabled={submitting !== null}
              loading={submitting === 'publish'}
            />
          </View>
        )}
      </View>
    </ScrollView>
  );
});

const styles = createThemedStyles(() => ({
  flex: { flex: 1 },
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
  },
  stepHead: { marginBottom: spacing.md },
  stepGap: { gap: spacing.md },
  helpText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  typeCardActive: { borderColor: colors.accent, backgroundColor: colors.accentSubtle },
  typeCardText: { flex: 1 },
  typeCardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  typeCardDesc: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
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
  summaryCard: {
    gap: 4,
  },
  summaryKind: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.textSecondary,
  },
  summaryName: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  summaryLine: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  summaryPrice: { fontFamily: fonts.mono, color: colors.textPrimary },
  error: { fontFamily: fonts.sans, fontSize: 12, color: colors.error },
  footer: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl, alignItems: 'stretch' },
  grow: { flex: 1 },
  publishGap: { marginBottom: spacing.sm },
  previewBody: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  previewHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginTop: -spacing.sm,
  },
  previewStage: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  previewMeta: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: VENUE_PASS_WIDTH.md,
  },
  previewAnother: { marginTop: spacing.xs },
  suggestRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.sm,
  },
  suggestChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  suggestChipOn: {
    backgroundColor: colors.foreground,
    borderColor: colors.foreground,
  },
  suggestTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.foreground,
  },
  suggestTxtOn: { color: colors.background },
}));
