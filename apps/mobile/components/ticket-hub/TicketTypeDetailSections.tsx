import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { TicketAccordionSection } from '@/components/ticket-hub/TicketAccordionSection';
import { TicketBenefitsEditor } from '@/components/ticket-hub/TicketBenefitsEditor';
import { TicketSalePeriodEditor } from '@/components/ticket-hub/TicketSalePeriodEditor';
import { TicketStockProgress } from '@/components/experience-hub/TicketStockProgress';
import { HubStatPair } from '@/components/experience-hub/HubStatPair';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { formatFcfa } from '@/lib/format-fcfa';
import type { TicketBenefit } from '@/lib/ticket-type-presets';
import {
  formatTicketDateShort,
  salePeriodLabel,
  ticketTypeStatusLabel,
  tierVisualForCode,
} from '@/lib/ticket-type-visuals';
import type { TicketTypeDetail } from '@/services/ticket-types.service';
import {
  deleteTicketType,
  duplicateTicketType,
  formatTicketTypeError,
  setTicketTypeActive,
  updateTicketType,
} from '@/services/ticket-types.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  type: TicketTypeDetail;
  onChanged: () => void;
  onDeleted: () => void;
  onDuplicated: (newId: string) => void;
};

export function TicketTypeDetailSections({
  eventId,
  type,
  onChanged,
  onDeleted,
  onDuplicated,
}: Props) {
  useTheme();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [openSection, setOpenSection] = useState<string>('info');
  const [name, setName] = useState(type.name);
  const [priceText, setPriceText] = useState(String(type.priceFcfa));
  const [qtyText, setQtyText] = useState(String(type.quantity ?? 0));
  const [benefits, setBenefits] = useState<TicketBenefit[]>(type.benefits);
  const [saleStartsAt, setSaleStartsAt] = useState<string | null>(type.saleStartsAt);
  const [saleEndsAt, setSaleEndsAt] = useState<string | null>(type.saleEndsAt);

  const visual = tierVisualForCode(type.code);
  const priceLocked = type.soldCount > 0;
  const status = ticketTypeStatusLabel(type);

  useEffect(() => {
    setName(type.name);
    setPriceText(String(type.priceFcfa));
    setQtyText(String(type.quantity ?? 0));
    setBenefits(type.benefits);
    setSaleStartsAt(type.saleStartsAt);
    setSaleEndsAt(type.saleEndsAt);
  }, [type]);

  function toggleSection(id: string) {
    setOpenSection((prev) => (prev === id ? '' : id));
  }

  function openActionsMenu() {
    Alert.alert(type.name, 'Actions', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: editing ? 'Terminer édition' : 'Modifier',
        onPress: () => setEditing((v) => !v),
      },
      {
        text: 'Dupliquer',
        onPress: () => void handleDuplicate(),
      },
      {
        text: type.isActive ? 'Suspendre' : 'Réactiver',
        onPress: () => void handleToggleActive(),
      },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: handleDelete,
      },
    ]);
  }

  async function handleSave() {
    const quantity = parseInt(qtyText.replace(/\s/g, ''), 10) || 0;
    const priceFcfa = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
    setBusy(true);
    try {
      await updateTicketType(eventId, type.id, {
        name: name.trim(),
        quantity,
        priceFcfa: priceLocked ? undefined : priceFcfa,
        benefits,
        saleStartsAt,
        saleEndsAt,
      });
      setEditing(false);
      onChanged();
    } catch (e) {
      Alert.alert('Enregistrement impossible', formatTicketTypeError(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleDuplicate() {
    setBusy(true);
    try {
      const copy = await duplicateTicketType(eventId, type.id);
      onDuplicated(copy.id);
    } catch (e) {
      Alert.alert('Duplication impossible', formatTicketTypeError(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleActive() {
    setBusy(true);
    try {
      await setTicketTypeActive(eventId, type.id, !type.isActive);
      onChanged();
    } catch (e) {
      Alert.alert('Action impossible', formatTicketTypeError(e));
    } finally {
      setBusy(false);
    }
  }

  function handleDelete() {
    Alert.alert('Supprimer ce type ?', 'Action définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setBusy(true);
            try {
              await deleteTicketType(eventId, type.id);
              onDeleted();
            } catch (e) {
              Alert.alert('Suppression impossible', formatTicketTypeError(e));
            } finally {
              setBusy(false);
            }
          })();
        },
      },
    ]);
  }

  return (
    <>
      <View style={[styles.hero, { borderColor: `${visual.accent}55` }]}>
        <View style={styles.heroTop}>
          <View style={[styles.badge, { backgroundColor: visual.soft }]}>
            <Text style={[styles.badgeText, { color: visual.accent }]}>{visual.label}</Text>
          </View>
          <Pressable onPress={openActionsMenu} hitSlop={8}>
            <InvoraIcon name="ellipsis-horizontal-circle" size={26} color={colors.mutedForeground} />
          </Pressable>
        </View>
        <Text style={styles.heroName}>{type.name}</Text>
        <Text style={styles.heroPrice}>{formatFcfa(type.priceFcfa)}</Text>
        <Text style={styles.heroStatus}>{status}</Text>
        <TicketStockProgress
          label="Stock"
          current={type.soldCount}
          total={type.quantity ?? Math.max(type.soldCount, 1)}
          accent={visual.accent}
          footerLabel="vendus"
        />
      </View>

      <TicketAccordionSection
        title="Informations"
        summary={`${type.soldCount} vendus · ${type.remaining ?? '—'} restants`}
        expanded={openSection === 'info'}
        onToggle={() => toggleSection('info')}
        accent={visual.accent}
      >
        {editing ? (
          <>
            <InvoraFieldLabel>Nom</InvoraFieldLabel>
            <TextInput value={name} onChangeText={setName} style={styles.input} />
            <InvoraFieldLabel>Prix (FCFA)</InvoraFieldLabel>
            <TextInput
              value={priceText}
              onChangeText={setPriceText}
              style={[styles.input, priceLocked && styles.inputDisabled]}
              editable={!priceLocked}
              keyboardType="number-pad"
            />
            {priceLocked ? (
              <Text style={styles.lockHint}>Prix figé — dupliquez pour un nouveau tarif.</Text>
            ) : null}
            <InvoraFieldLabel>Quantité</InvoraFieldLabel>
            <TextInput value={qtyText} onChangeText={setQtyText} style={styles.input} keyboardType="number-pad" />
            <CtaButton label="Enregistrer" variant="primary" onPress={() => void handleSave()} disabled={busy} />
          </>
        ) : (
          <>
            <InfoRow label="Vendus" value={String(type.soldCount)} />
            <InfoRow label="Restants" value={type.remaining != null ? String(type.remaining) : '—'} />
            <InfoRow label="Net / billet" value={formatFcfa(type.organizerNetFcfa)} />
          </>
        )}
      </TicketAccordionSection>

      <TicketAccordionSection
        title="Période de vente"
        summary={salePeriodLabel(saleStartsAt, saleEndsAt) ?? 'Ouverte'}
        expanded={openSection === 'period'}
        onToggle={() => toggleSection('period')}
        accent={visual.accent}
      >
        <TicketSalePeriodEditor
          saleStartsAt={saleStartsAt}
          saleEndsAt={saleEndsAt}
          onChangeStarts={setSaleStartsAt}
          onChangeEnds={setSaleEndsAt}
          readOnly={!editing}
          embedded
        />
        {editing ? (
          <CtaButton label="Enregistrer la période" variant="secondary" onPress={() => void handleSave()} disabled={busy} />
        ) : null}
      </TicketAccordionSection>

      <TicketAccordionSection
        title="Accès inclus"
        summary={`${benefits.filter((b) => b.included).length} accès`}
        expanded={openSection === 'benefits'}
        onToggle={() => toggleSection('benefits')}
        accent={visual.accent}
      >
        <TicketBenefitsEditor benefits={benefits} onChange={setBenefits} readOnly={!editing} />
        {editing ? (
          <CtaButton label="Enregistrer les accès" variant="secondary" onPress={() => void handleSave()} disabled={busy} />
        ) : null}
      </TicketAccordionSection>

      <TicketAccordionSection
        title="QR & sécurité"
        summary="QR unique · Scanner · Anti-fraude"
        expanded={openSection === 'qr'}
        onToggle={() => toggleSection('qr')}
        accent={visual.accent}
      >
        <QrInfoRow icon="qr-code" label="QR unique par acheteur à l'achat" />
        <QrInfoRow icon="scan" label="Validation scanner à l'entrée" />
        <QrInfoRow icon="shield" label="Contrôle fraude & paiement" />
      </TicketAccordionSection>

      <TicketAccordionSection
        title="Statistiques"
        summary={`${formatFcfa(type.revenueFcfa)} générés`}
        expanded={openSection === 'stats'}
        onToggle={() => toggleSection('stats')}
        accent={visual.accent}
      >
        <View style={styles.statsRow}>
          <HubStatPair label="Aujourd'hui" value={String(type.soldToday)} />
          <HubStatPair label="Semaine" value={String(type.soldThisWeek)} />
        </View>
        <View style={styles.statsRow}>
          <HubStatPair label="Revenu" value={formatFcfa(type.revenueFcfa)} />
          <HubStatPair label="Période fin" value={formatTicketDateShort(saleEndsAt) || '—'} />
        </View>
        <CtaButton
          label="Voir statistiques événement"
          variant="secondary"
          onPress={() => router.push(`/(tabs)/evenements/${eventId}/statistiques` as never)}
        />
      </TicketAccordionSection>
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function QrInfoRow({ icon, label }: { icon: InvoraIconName; label: string }) {
  useTheme();
  return (
    <View style={styles.qrRow}>
      <InvoraIcon name={icon} size={18} color="#22C55E" />
      <Text style={styles.qrLabel}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  hero: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.pill },
  badgeText: { fontFamily: fonts.sansSemiBold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase' },
  heroName: { fontFamily: fonts.sansSemiBold, fontSize: 24, color: colors.foreground },
  heroPrice: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  heroStatus: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.mutedForeground },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  infoLabel: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground },
  infoValue: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
  },
  inputDisabled: { opacity: 0.6 },
  lockHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  qrRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  qrLabel: { fontFamily: fonts.sans, fontSize: 14, color: colors.foreground },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
}));
