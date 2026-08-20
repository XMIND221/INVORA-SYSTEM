import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { feedback } from '@/lib/feedback';
import { formatFcfa } from '@/lib/format-fcfa';
import type { TicketBenefit } from '@/lib/ticket-type-presets';
import { professionalApplicationService } from '@/services/professional-application.service';
import { createTicketType, type ProductKind } from '@/services/ticket-types.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const STEPS = ['Type', 'Informations', 'Vente', 'Détails', 'Récapitulatif'] as const;

type Props = {
  /** Si fourni, utilisé directement — saute la résolution "mon établissement". */
  eventId?: string;
  onDone?: () => void;
};

export function OfferCreateForm({ eventId: eventIdProp, onDone }: Props = {}) {
  useTheme();
  const router = useRouter();
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState<'draft' | 'publish' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [productKind, setProductKind] = useState<ProductKind>('billet');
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

  const priceFcfa = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
  const quantity = unlimited ? null : parseInt(quantityText.replace(/\s/g, ''), 10) || 0;
  const entriesAllowed = entriesText.trim() ? parseInt(entriesText.replace(/\s/g, ''), 10) || null : null;

  const canContinue = (() => {
    if (step === 1) return name.trim().length > 1 && (unlimited || quantity! > 0);
    return true;
  })();

  useFocusEffect(
    useCallback(() => {
      if (eventIdProp) {
        setEventId(eventIdProp);
        return;
      }
      void professionalApplicationService
        .myApplication()
        .then((app) => setEventId(app?.venueEventId ?? null))
        .catch((e) => setResolveError(e instanceof Error ? e.message : "Impossible de charger votre établissement."));
    }, [eventIdProp]),
  );

  async function handleSubmit(publish: boolean) {
    if (!eventId) return;
    setError(null);
    setSubmitting(publish ? 'publish' : 'draft');
    try {
      await createTicketType({
        eventId,
        code: 'custom',
        name: name.trim(),
        description: description.trim() || undefined,
        priceFcfa,
        quantity,
        conditions: conditions.trim() || undefined,
        saleStartsAt,
        saleEndsAt,
        benefits,
        productKind,
        validFrom: productKind === 'pass' ? validFrom : undefined,
        validUntil: productKind === 'pass' ? validUntil : undefined,
        entriesAllowed: productKind === 'pass' ? entriesAllowed : undefined,
        isActive: publish,
      });

      feedback.success(publish ? 'Offre publiée.' : 'Offre enregistrée en brouillon.');
      if (onDone) onDone();
      else router.replace('/(tabs)/compte/professionnel/etablissement/offres' as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : "L'offre n'a pas pu être enregistrée.");
      setSubmitting(null);
    }
  }

  if (eventId === undefined && !resolveError) {
    return <LoadingState message="Chargement de votre établissement…" />;
  }

  if (resolveError || eventId === null) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Aucun établissement"
        description={resolveError ?? "Créez d'abord votre établissement pour proposer des billets ou pass."}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <SectionHeader
        eyebrow={`Étape ${step + 1}/${STEPS.length}`}
        title={STEPS[step]}
        titleVariant="braise"
        monoEyebrow
        style={styles.stepHead}
      />

      {step === 0 ? (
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

      {step === 1 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <TextField
            label="Nom de l'offre"
            value={name}
            onChangeText={setName}
            placeholder={productKind === 'pass' ? 'Ex. Pass 7 jours' : 'Ex. Billet adulte'}
          />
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
            <Text style={styles.checkboxText}>Stock illimité</Text>
          </PressableClean>
          {!unlimited ? (
            <TextField
              label="Quantité disponible"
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

      {step === 2 ? (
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

      {step === 3 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          {productKind === 'pass' ? (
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
          <TicketBenefitsEditor benefits={benefits} onChange={setBenefits} />
        </SurfaceCard>
      ) : null}

      {step === 4 ? (
        <View style={styles.stepGap}>
          <SurfaceCard elevated style={styles.summaryCard}>
            <Text style={styles.summaryKind}>{productKind === 'pass' ? 'PASS' : 'BILLET'}</Text>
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
            {productKind === 'pass' && (validFrom || validUntil) ? (
              <Text style={styles.summaryLine}>
                Valable {validFrom ? `du ${new Date(validFrom).toLocaleDateString('fr-FR')} ` : ''}
                {validUntil ? `au ${new Date(validUntil).toLocaleDateString('fr-FR')}` : ''}
              </Text>
            ) : null}
            {benefits.length > 0 ? (
              <Text style={styles.summaryLine}>{benefits.length} accès inclus listé(s)</Text>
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
}

const styles = createThemedStyles(() => ({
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
}));
