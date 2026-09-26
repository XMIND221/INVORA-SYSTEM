import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { feedback } from '@/lib/feedback';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { isDuplicateOfferName } from '@/lib/venue-offer-names';
import { venueOfferCatalog } from '@/lib/venue-visitor-pass';
import type { EstablishmentType } from '@/types/professional-application';
import { professionalApplicationService } from '@/services/professional-application.service';
import { createTicketType, formatTicketTypeError, listTicketTypes } from '@/services/ticket-types.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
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

  if (eventId === undefined && !error) {
    return <LoadingState message="Chargement…" />;
  }

  if (eventId === null) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Aucun établissement"
        description="Créez d'abord votre établissement pour proposer des accès d'entrée."
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <SectionHeader
        eyebrow="Accès"
        title="Créer un ou plusieurs accès"
        description="Sélectionnez un ou plusieurs types du catalogue — adulte, enfant, famille, etc. — puis définissez prix et stock pour chacun."
        titleVariant="braise"
        monoEyebrow
      />

      <SurfaceCard elevated style={styles.card}>
        <Text style={styles.help}>Catalogue — sélectionnez un ou plusieurs types</Text>
        <View style={styles.chips}>
          {catalog.map((opt) => {
            const on = Boolean(selected[opt.code]);
            return (
              <PressableClean
                key={opt.code}
                style={[styles.chip, on && styles.chipOn]}
                onPress={() => toggleCatalog(opt.code, opt.label)}
                pressedOpacity={0.9}
              >
                <Text style={[styles.chipTxt, on && styles.chipTxtOn]}>{opt.label}</Text>
              </PressableClean>
            );
          })}
        </View>
      </SurfaceCard>

      {Object.values(selected).map((row) => (
        <SurfaceCard key={row.key} elevated style={styles.card}>
          <TextField
            label="Nom"
            value={row.name}
            onChangeText={(name) => patchRow(row.key, { name })}
          />
          <TextField
            label="Prix (FCFA)"
            value={row.priceText}
            onChangeText={(priceText) => patchRow(row.key, { priceText })}
            keyboardType="number-pad"
          />
          <PressableClean
            style={styles.check}
            onPress={() => patchRow(row.key, { unlimited: !row.unlimited })}
            pressedOpacity={0.85}
          >
            <View style={[styles.box, row.unlimited && styles.boxOn]}>
              {row.unlimited ? <InvoraIcon name="checkmark" size={12} color={colors.textOnAccent} /> : null}
            </View>
            <Text style={styles.checkTxt}>Stock illimité</Text>
          </PressableClean>
          {row.unlimited ? null : (
            <TextField
              label="Stock"
              value={row.quantityText}
              onChangeText={(quantityText) => patchRow(row.key, { quantityText })}
              keyboardType="number-pad"
            />
          )}
        </SurfaceCard>
      ))}

      {custom.map((row) => (
        <SurfaceCard key={row.key} elevated style={styles.card}>
          <TextField
            label="Nom libre"
            value={row.name}
            onChangeText={(name) => patchRow(row.key, { name })}
            placeholder="Ex. Tarif réduit"
          />
          <TextField
            label="Prix (FCFA)"
            value={row.priceText}
            onChangeText={(priceText) => patchRow(row.key, { priceText })}
            keyboardType="number-pad"
          />
          <TextField
            label="Stock"
            value={row.quantityText}
            onChangeText={(quantityText) => patchRow(row.key, { quantityText })}
            keyboardType="number-pad"
          />
        </SurfaceCard>
      ))}

      <CtaButton
        label="Ajouter une ligne libre"
        variant="secondary"
        onPress={() => setCustom((rows) => [...rows, emptyCustom()])}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <CtaButton
        label={
          submitting
            ? 'Création…'
            : drafts.length === 0
              ? 'Choisissez au moins un type'
              : `Créer ${drafts.length} type${drafts.length > 1 ? 's' : ''}`
        }
        onPress={() => void handleCreate()}
        disabled={submitting || drafts.length === 0}
        loading={submitting}
      />
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
    gap: spacing.md,
  },
  card: { gap: spacing.sm },
  help: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.foreground, borderColor: colors.foreground },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
  chipTxtOn: { color: colors.background },
  check: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  box: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkTxt: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary },
  error: { fontFamily: fonts.sans, fontSize: 13, color: colors.error },
}));
