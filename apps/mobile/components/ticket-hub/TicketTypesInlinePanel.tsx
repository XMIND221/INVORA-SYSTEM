import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { TicketBenefitsEditor } from '@/components/ticket-hub/TicketBenefitsEditor';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { QuoteSummaryCard } from '@/components/ux/QuoteSummaryCard';
import {
  cloneBenefits,
  TICKET_TYPE_PRESETS,
  type TicketBenefit,
  type TicketTypePreset,
} from '@/lib/ticket-type-presets';
import { formatFcfa } from '@/lib/format-fcfa';
import { tierVisualForCode } from '@/lib/ticket-type-visuals';
import { fetchVendreExperienceQuote } from '@/services/experience-pricing.service';
import {
  createTicketType,
  formatTicketTypeError,
} from '@/services/ticket-types.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  sortOrderBase?: number;
  onCreated: () => void;
};

export function TicketTypesInlinePanel({
  eventId,
  sortOrderBase = 0,
  onCreated,
}: Props) {
  useTheme();
  const [preset, setPreset] = useState<TicketTypePreset>(TICKET_TYPE_PRESETS[0]!);
  const [name, setName] = useState(preset.name);
  const [priceText, setPriceText] = useState(String(preset.defaultPriceFcfa));
  const [qtyText, setQtyText] = useState(String(preset.defaultQuantity));
  const [benefits, setBenefits] = useState<TicketBenefit[]>(() => cloneBenefits(preset.benefits));
  const [busy, setBusy] = useState(false);

  const priceFcfa = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
  const quantity = parseInt(qtyText.replace(/\s/g, ''), 10) || 0;

  const quoteQuery = useQuery({
    queryKey: ['ticket-inline-quote', priceFcfa, quantity],
    queryFn: () => fetchVendreExperienceQuote(priceFcfa, quantity),
    enabled: priceFcfa >= 0 && quantity > 0,
  });

  useEffect(() => {
    setName(preset.name);
    setPriceText(String(preset.defaultPriceFcfa));
    setQtyText(String(preset.defaultQuantity));
    setBenefits(cloneBenefits(preset.benefits));
  }, [preset]);

  async function handleCreate() {
    if (!name.trim() || quantity <= 0) {
      Alert.alert('Champs requis', 'Nom et quantité sont obligatoires.');
      return;
    }
    setBusy(true);
    try {
      await createTicketType({
        eventId,
        code: preset.code,
        name: name.trim(),
        priceFcfa,
        quantity,
        benefits,
        sortOrder: sortOrderBase,
      });
      onCreated();
    } catch (e) {
      Alert.alert('Création impossible', formatTicketTypeError(e));
    } finally {
      setBusy(false);
    }
  }

  const quote = quoteQuery.data;

  return (
    <HubModuleShell title="Types & stock">
      <View style={styles.chips}>
        {TICKET_TYPE_PRESETS.map((p) => {
          const v = tierVisualForCode(p.code);
          const active = preset.code === p.code;
          return (
            <PressableClean
              key={p.code}
              style={[styles.chip, active && { borderColor: v.accent, backgroundColor: v.soft }]}
              onPress={() => setPreset(p)}
            >
              <Text style={[styles.chipText, active && { color: v.accent }]}>{p.name}</Text>
            </PressableClean>
          );
        })}
      </View>

      <Text style={styles.label}>Nom</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} />

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Prix FCFA</Text>
          <TextInput value={priceText} onChangeText={setPriceText} style={styles.input} keyboardType="number-pad" />
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>Quantité</Text>
          <TextInput value={qtyText} onChangeText={setQtyText} style={styles.input} keyboardType="number-pad" />
        </View>
      </View>

      {quote ? (
        <QuoteSummaryCard
          title="Devis"
          rows={[
            { label: 'Net / billet', value: formatFcfa(quote.organizerNetFcfa), highlight: true },
            { label: 'Potentiel', value: formatFcfa(quote.organizerNetFcfa * quantity) },
          ]}
        />
      ) : null}

      <TicketBenefitsEditor benefits={benefits} onChange={setBenefits} />

      <CtaButton label="Ajouter le type" variant="primary" onPress={() => void handleCreate()} disabled={busy} />
    </HubModuleShell>
  );
}

const styles = createThemedStyles(() => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground, marginBottom: 4 },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
}));
