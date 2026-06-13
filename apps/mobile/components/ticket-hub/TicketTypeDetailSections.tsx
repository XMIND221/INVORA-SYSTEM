import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { TicketBenefitsEditor } from '@/components/ticket-hub/TicketBenefitsEditor';
import { TicketSalePeriodEditor } from '@/components/ticket-hub/TicketSalePeriodEditor';
import { HubStatPair } from '@/components/experience-hub/HubStatPair';
import { CtaButton } from '@/components/ux/CtaButton';
import { formatFcfa } from '@/lib/format-fcfa';
import type { TicketBenefit } from '@/lib/ticket-type-presets';
import type { TicketTypeDetail } from '@/services/ticket-types.service';
import {
  deleteTicketType,
  duplicateTicketType,
  formatTicketTypeError,
  setTicketTypeActive,
  updateTicketType,
} from '@/services/ticket-types.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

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
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(type.name);
  const [priceText, setPriceText] = useState(String(type.priceFcfa));
  const [qtyText, setQtyText] = useState(String(type.quantity ?? 0));
  const [benefits, setBenefits] = useState<TicketBenefit[]>(type.benefits);
  const [saleStartsAt, setSaleStartsAt] = useState<string | null>(type.saleStartsAt);
  const [saleEndsAt, setSaleEndsAt] = useState<string | null>(type.saleEndsAt);

  useEffect(() => {
    setName(type.name);
    setPriceText(String(type.priceFcfa));
    setQtyText(String(type.quantity ?? 0));
    setBenefits(type.benefits);
    setSaleStartsAt(type.saleStartsAt);
    setSaleEndsAt(type.saleEndsAt);
  }, [type]);

  const priceLocked = type.soldCount > 0;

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
    Alert.alert(
      'Supprimer ce type ?',
      'Cette action est définitive.',
      [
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
      ],
    );
  }

  return (
    <>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informations</Text>
        {editing ? (
          <>
            <Text style={styles.fieldLabel}>Nom</Text>
            <TextInput value={name} onChangeText={setName} style={styles.input} />
            <Text style={styles.fieldLabel}>Prix (FCFA)</Text>
            <TextInput
              value={priceText}
              onChangeText={setPriceText}
              style={[styles.input, priceLocked && styles.inputDisabled]}
              editable={!priceLocked}
              keyboardType="number-pad"
            />
            {priceLocked ? (
              <Text style={styles.lockHint}>Prix figé après ventes — dupliquez pour un nouveau tarif.</Text>
            ) : null}
            <Text style={styles.fieldLabel}>Quantité</Text>
            <TextInput value={qtyText} onChangeText={setQtyText} style={styles.input} keyboardType="number-pad" />
          </>
        ) : (
          <>
            <InfoRow label="Nom" value={type.name} />
            <InfoRow label="Prix" value={formatFcfa(type.priceFcfa)} />
            <InfoRow label="Quantité" value={String(type.quantity ?? '—')} />
            <InfoRow label="Vendus" value={String(type.soldCount)} />
            <InfoRow label="Restants" value={type.remaining != null ? String(type.remaining) : '—'} />
            {!type.isActive ? (
              <Text style={styles.suspended}>Type suspendu — invisible à l&apos;achat public.</Text>
            ) : null}
          </>
        )}
      </View>

      <TicketSalePeriodEditor
        saleStartsAt={saleStartsAt}
        saleEndsAt={saleEndsAt}
        onChangeStarts={setSaleStartsAt}
        onChangeEnds={setSaleEndsAt}
        readOnly={!editing}
      />

      <TicketBenefitsEditor
        benefits={benefits}
        onChange={setBenefits}
        readOnly={!editing}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>QR & sécurité</Text>
        <QrInfoRow icon="qr-code-outline" label="QR unique par acheteur" />
        <QrInfoRow icon="scan-outline" label="Validation scanner à l'entrée" />
        <QrInfoRow icon="shield-checkmark-outline" label="Contrôle fraude & statut paiement" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statistiques billet</Text>
        <View style={styles.statsRow}>
          <HubStatPair label="Vendus aujourd'hui" value={String(type.soldToday)} />
          <HubStatPair label="Vendus semaine" value={String(type.soldThisWeek)} />
        </View>
        <View style={styles.statsRow}>
          <HubStatPair label="Revenu généré" value={formatFcfa(type.revenueFcfa)} />
          <HubStatPair label="Net / billet" value={formatFcfa(type.organizerNetFcfa)} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.actions}>
          {editing ? (
            <>
              <CtaButton label="Enregistrer" variant="primary" onPress={() => void handleSave()} disabled={busy} />
              <CtaButton label="Annuler" variant="secondary" onPress={() => setEditing(false)} disabled={busy} />
            </>
          ) : (
            <>
              <CtaButton label="Modifier" variant="primary" onPress={() => setEditing(true)} disabled={busy} />
              <CtaButton label="Dupliquer" variant="secondary" onPress={() => void handleDuplicate()} disabled={busy} />
              <CtaButton
                label={type.isActive ? 'Suspendre' : 'Réactiver'}
                variant="secondary"
                onPress={() => void handleToggleActive()}
                disabled={busy}
              />
              <CtaButton label="Supprimer" variant="secondary" onPress={handleDelete} disabled={busy} />
            </>
          )}
        </View>
      </View>
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function QrInfoRow({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.qrRow}>
      <Ionicons name={icon} size={18} color="#22C55E" />
      <Text style={styles.qrLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  infoLabel: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground },
  infoValue: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  suspended: { fontFamily: fonts.sans, fontSize: 13, color: '#F59E0B', marginTop: spacing.xs },
  fieldLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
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
  actions: { gap: spacing.sm },
});
