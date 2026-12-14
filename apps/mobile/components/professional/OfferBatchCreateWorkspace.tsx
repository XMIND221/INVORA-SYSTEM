import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { Text, TextInput, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { LUX, VenueChip, VenueHead, VenueScroll } from '@/components/professional/venue/VenueUi';
import { feedback } from '@/lib/feedback';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { isDuplicateOfferName } from '@/lib/venue-offer-names';
import { venueOfferCatalog } from '@/lib/venue-visitor-pass';
import type { EstablishmentType } from '@/types/professional-application';
import { professionalApplicationService } from '@/services/professional-application.service';
import { createTicketType, formatTicketTypeError, listTicketTypes } from '@/services/ticket-types.service';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type DraftRow = {
  key: string;
  name: string;
  priceText: string;
  quantityText: string;
  unlimited: boolean;
};

function emptyCustom(): DraftRow {
  return {
    key: `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    priceText: '0',
    quantityText: '100',
    unlimited: false,
  };
}

export function OfferBatchCreateWorkspace() {
  useTheme();
  const router = useRouter();
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [establishmentType, setEstablishmentType] = useState<EstablishmentType>('autre');
  const [existingNames, setExistingNames] = useState<{ id: string; name: string }[]>([]);
  const [selected, setSelected] = useState<Record<string, DraftRow>>({});
  const [custom, setCustom] = useState<DraftRow[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const catalog = useMemo(() => venueOfferCatalog(establishmentType), [establishmentType]);

  const load = useCallback(async () => {
    const app = await professionalApplicationService.myApplication();
    const id = app?.venueEventId ?? null;
    setEventId(id);
    setEstablishmentType(app?.establishmentType ?? 'autre');
    if (id) {
      const rows = await listTicketTypes(id);
      setExistingNames(rows.map((r) => ({ id: r.id, name: r.name })));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load().catch((e) => {
        setError(e instanceof Error ? e.message : 'Impossible de charger le lieu.');
      });
    }, [load]),
  );

  /** Présélection venue de l'écran Accès (`?preset=code1,code2`). */
  const presetParam = useLocalSearchParams<{ preset?: string }>().preset;
  const presetApplied = useRef(false);
  useEffect(() => {
    if (presetApplied.current || !presetParam || eventId === undefined || !catalog.length) return;
    const codes = presetParam.split(',').map((c) => c.trim()).filter(Boolean);
    const rows: Record<string, DraftRow> = {};
    for (const opt of catalog) {
      if (codes.includes(opt.code)) {
        rows[opt.code] = { key: opt.code, name: opt.label, priceText: '0', quantityText: '100', unlimited: false };
      }
    }
    if (Object.keys(rows).length) {
      presetApplied.current = true;
      setSelected((prev) => ({ ...rows, ...prev }));
    }
  }, [presetParam, catalog, eventId]);

  const drafts = useMemo(() => [...Object.values(selected), ...custom.filter((r) => r.name.trim())], [
    selected,
    custom,
  ]);

  function toggleCatalog(code: string, label: string) {
    setSelected((prev) => {
      if (prev[code]) {
        const next = { ...prev };
        delete next[code];
        return next;
      }
      return {
        ...prev,
        [code]: {
          key: code,
          name: label,
          priceText: '0',
          quantityText: '100',
          unlimited: false,
        },
      };
    });
  }

  function patchRow(key: string, patch: Partial<DraftRow>) {
    setSelected((prev) => {
      if (prev[key]) return { ...prev, [key]: { ...prev[key]!, ...patch } };
      return prev;
    });
    setCustom((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  async function handleCreate() {
    if (!eventId || drafts.length === 0) return;
    setError(null);
    const names = drafts.map((d) => d.name.trim());
    const seen = new Set<string>();
    for (const name of names) {
      const key = name.toLowerCase();
      if (seen.has(key) || isDuplicateOfferName(existingNames, name)) {
        setError(`Nom déjà utilisé : ${name}`);
        return;
      }
      seen.add(key);
    }
    setSubmitting(true);
    try {
      for (const [index, row] of drafts.entries()) {
        const priceFcfa = parseInt(row.priceText.replace(/\s/g, ''), 10) || 0;
        const quantity = row.unlimited ? null : parseInt(row.quantityText.replace(/\s/g, ''), 10) || 0;
        await createTicketType({
          eventId,
          code: `custom_${Date.now().toString(36)}_${index}`,
          name: row.name.trim(),
          priceFcfa,
          quantity,
          productKind: 'billet',
          isActive: true,
        });
      }
      feedback.success(
        drafts.length === 1 ? 'Type d’accès créé.' : `${drafts.length} types d’accès créés.`,
      );
      router.replace('/(tabs)/compte/professionnel/etablissement/offres' as never);
    } catch (e) {
      setError(formatTicketTypeError(e) !== 'Enregistrement impossible. Réessayez.'
        ? formatTicketTypeError(e)
        : getSupabaseMessage(e) || 'Création impossible.');
    } finally {
      setSubmitting(false);
    }
  }

  function removeRow(key: string) {
    setSelected((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setCustom((rows) => rows.filter((r) => r.key !== key));
  }

  if (eventId === undefined && !error) {
    return <LoadingState message="Chargement…" />;
  }

  if (eventId === null) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Aucun établissement"
        description="Créez d’abord votre établissement pour proposer des accès."
      />
    );
  }

  const rows = [...Object.values(selected), ...custom];

  function rowCard(row: DraftRow, free: boolean) {
    const price = parseInt(row.priceText.replace(/\s/g, ''), 10) || 0;
    return (
      <View key={row.key} style={styles.rowCard}>
        <View style={styles.rowHead}>
          <TextInput
            style={styles.nameInput}
            value={row.name}
            onChangeText={(name) => patchRow(row.key, { name })}
            placeholder={free ? 'Nom de l’accès (ex. Tarif réduit)' : 'Nom'}
            placeholderTextColor={LUX.faint}
          />
          <PressableClean onPress={() => removeRow(row.key)} hitSlop={10} accessibilityLabel="Retirer">
            <InvoraIon name="close" size={16} color={LUX.muted} />
          </PressableClean>
        </View>
        <View style={styles.fields}>
          <View style={styles.field}>
            <Text style={styles.fieldLbl}>Prix</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                value={row.priceText}
                onChangeText={(priceText) => patchRow(row.key, { priceText: priceText.replace(/[^0-9]/g, '') })}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={LUX.faint}
              />
              <Text style={styles.unit}>{price === 0 ? 'Gratuit' : 'F'}</Text>
            </View>
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLbl}>Stock</Text>
            {row.unlimited ? (
              <PressableClean style={styles.inputWrap} onPress={() => patchRow(row.key, { unlimited: false })}>
                <Text style={styles.unlimited}>Illimité</Text>
                <InvoraIon name="infinite" size={15} color={LUX.gold} />
              </PressableClean>
            ) : (
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  value={row.quantityText}
                  onChangeText={(quantityText) => patchRow(row.key, { quantityText: quantityText.replace(/[^0-9]/g, '') })}
                  keyboardType="number-pad"
                  placeholderTextColor={LUX.faint}
                />
                <PressableClean onPress={() => patchRow(row.key, { unlimited: true })} hitSlop={8} accessibilityLabel="Stock illimité">
                  <InvoraIon name="infinite" size={15} color={LUX.muted} />
                </PressableClean>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <VenueScroll>
        <VenueHead
          kicker="NOUVEL ACCÈS"
          title="Créer des accès"
          meta="Choisissez les types, puis fixez prix et stock"
        />

        <View style={styles.chips}>
          {catalog.map((opt) => (
            <VenueChip
              key={opt.code}
              label={opt.label}
              icon={selected[opt.code] ? 'checkmark' : 'add'}
              on={Boolean(selected[opt.code])}
              onPress={() => toggleCatalog(opt.code, opt.label)}
            />
          ))}
          <VenueChip label="Autre" icon="create-outline" onPress={() => setCustom((r) => [...r, emptyCustom()])} />
        </View>

        {rows.length === 0 ? (
          <Text style={styles.hint}>Touchez un type ci-dessus pour l’ajouter.</Text>
        ) : (
          rows.map((row) => rowCard(row, !selected[row.key]))
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </VenueScroll>

      <View style={styles.footer}>
        <PressableClean
          style={[styles.cta, (submitting || drafts.length === 0) && styles.ctaOff]}
          onPress={() => void handleCreate()}
          disabled={submitting || drafts.length === 0}
          pressedOpacity={0.9}
          accessibilityRole="button"
        >
          <Text style={styles.ctaTxt}>
            {submitting
              ? 'Création…'
              : drafts.length === 0
                ? 'Choisissez au moins un type'
                : `Créer ${drafts.length} accès`}
          </Text>
          {drafts.length > 0 && !submitting ? <InvoraIon name="arrow-forward" size={16} color={LUX.onGold} /> : null}
        </PressableClean>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  hint: { fontFamily: fonts.sans, fontSize: 12.5, color: LUX.muted, textAlign: 'center', paddingVertical: 10 },
  rowCard: {
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameInput: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: LUX.ivory, paddingVertical: 2 },
  fields: { flexDirection: 'row', gap: 8 },
  field: { flex: 1, gap: 4 },
  fieldLbl: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 1.2, color: LUX.gold },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 11,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  input: { flex: 1, fontFamily: fonts.monoSemiBold, fontSize: 14, color: LUX.ivory, paddingVertical: 0 },
  unit: { fontFamily: fonts.sans, fontSize: 11.5, color: LUX.muted },
  unlimited: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 13, color: LUX.gold },
  error: { fontFamily: fonts.sans, fontSize: 12.5, color: LUX.error },
  footer: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14, borderTopWidth: 1, borderTopColor: colors.border },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    backgroundColor: LUX.goldBright,
  },
  ctaOff: { opacity: 0.45 },
  ctaTxt: { fontFamily: fonts.sansBold, fontSize: 14.5, color: LUX.onGold },
}));
