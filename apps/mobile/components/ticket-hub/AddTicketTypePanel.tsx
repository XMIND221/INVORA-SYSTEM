import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { QuoteSummaryCard } from '@/components/ux/QuoteSummaryCard';
import { TicketBenefitsEditor } from '@/components/ticket-hub/TicketBenefitsEditor';
import { PressableClean } from '@/components/PressableClean';
import {
  cloneBenefits,
  TICKET_TYPE_PRESETS,
  type TicketBenefit,
  type TicketTypePreset,
} from '@/lib/ticket-type-presets';
import { formatFcfa } from '@/lib/format-fcfa';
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
  onCreated: (typeId: string) => void;
  onCancel?: () => void;
};

export function AddTicketTypePanel({ eventId, onCreated, onCancel }: Props) {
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
    queryKey: ['ticket-type-quote', priceFcfa, quantity],
    queryFn: () => fetchVendreExperienceQuote(priceFcfa, quantity),
    enabled: priceFcfa >= 0 && quantity > 0,
  });

  useEffect(() => {
    setName(preset.name);
    setPriceText(String(preset.defaultPriceFcfa));
    setQtyText(String(preset.defaultQuantity));
    setBenefits(cloneBenefits(preset.benefits));
  }, [preset]);

  function selectPreset(p: TicketTypePreset) {
    setPreset(p);
  }

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Nom requis', 'Indiquez le nom du billet.');
      return;
    }
    if (quantity <= 0) {
      Alert.alert('Quantité requise', 'Indiquez une quantité supérieure à 0.');
      return;
    }
    setBusy(true);
    try {
      const created = await createTicketType({
        eventId,
        code: preset.code,
        name: name.trim(),
        priceFcfa,
        quantity,
        benefits,
      });
      onCreated(created.id);
    } catch (e) {
      Alert.alert('Création impossible', formatTicketTypeError(e));
    } finally {
      setBusy(false);
    }
  }

  const quote = quoteQuery.data;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>Nouveau billet</Text>
      <Text style={styles.title}>Choisir un preset</Text>

      <View style={styles.chips}>
        {TICKET_TYPE_PRESETS.map((p) => (
          <PressableClean
            key={p.code}
            style={[styles.chip, preset.code === p.code && styles.chipActive]}
            onPress={() => selectPreset(p)}
            pressedOpacity={0.9}
          >
            <Text style={[styles.chipText, preset.code === p.code && styles.chipTextActive]}>
              {p.name}
            </Text>
          </PressableClean>
        ))}
      </View>

      <InvoraFieldLabel>Nom</InvoraFieldLabel>
      <TextInput
        value={name}
        onChangeText={setName}
        style={styles.input}
        placeholder="VIP"
        placeholderTextColor={colors.mutedForeground}
      />

      <InvoraFieldLabel>Prix (FCFA)</InvoraFieldLabel>
      <TextInput
        value={priceText}
        onChangeText={setPriceText}
        style={styles.input}
        keyboardType="number-pad"
        placeholder="25000"
        placeholderTextColor={colors.mutedForeground}
      />

      <InvoraFieldLabel>Quantité</InvoraFieldLabel>
      <TextInput
        value={qtyText}
        onChangeText={setQtyText}
        style={styles.input}
        keyboardType="number-pad"
        placeholder="150"
        placeholderTextColor={colors.mutedForeground}
      />

      {quote ? (
        <QuoteSummaryCard
          title="Devis billetterie"
          rows={[
            { label: 'Prix unitaire', value: formatFcfa(quote.priceFcfa) },
            { label: 'Frais visiteur (+10 %)', value: formatFcfa(quote.visitorFeeFcfa ?? 0) },
            { label: 'Commission établissement', value: formatFcfa(quote.venueCommissionFcfa ?? 0) },
            { label: 'Montant établissement / billet', value: formatFcfa(quote.venueNetFcfa ?? quote.organizerNetFcfa), highlight: true },
            { label: 'Frais de service INVORA (brut)', value: formatFcfa(quote.invoraGrossFcfa ?? quote.commissionPerTicketFcfa) },
            { label: 'Potentiel net total', value: formatFcfa((quote.venueNetFcfa ?? 0) * quantity) },
          ]}
          hint="Grille officielle · présence 0 F · +10 % visiteur · le lieu conserve 100 % du billet · INVORA net = frais de service − Bictorys (après paiement, mode test)."
        />
      ) : null}

      <TicketBenefitsEditor benefits={benefits} onChange={setBenefits} />

      <CtaButton
        label="Créer le billet"
        variant="primary"
        onPress={() => void handleCreate()}
        disabled={busy}
        style={{ marginTop: spacing.sm }}
      />
      {onCancel ? (
        <CtaButton label="Annuler" variant="secondary" onPress={onCancel} style={{ marginTop: spacing.xs }} />
      ) : null}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  scroll: { flex: 1 },
  content: { paddingBottom: spacing.xl },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.md },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#3B82F611',
  },
  chipText: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  chipTextActive: { color: '#3B82F6', fontFamily: fonts.sansMedium },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.foreground,
  },
}));
