import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { INVITER_GUEST_TYPE_CODES } from '@/lib/access-types';
import { accessVisualForCode } from '@/lib/inviter-access-visuals';
import { createStarterAccessPack } from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  activeCodes: string[];
  onCreated: () => void;
};

export function InviterStarterPack({ eventId, activeCodes, onCreated }: Props) {
  const [busy, setBusy] = useState(false);
  const missing = INVITER_GUEST_TYPE_CODES.filter((c) => !activeCodes.includes(c));

  if (missing.length === 0) return null;

  async function handleCreatePack() {
    setBusy(true);
    try {
      await createStarterAccessPack(eventId);
      onCreated();
      Alert.alert('Accès créés', 'Famille, Standard, VIP et Presse sont prêts — ajustez les quantités.');
    } catch (e) {
      Alert.alert('Création impossible', e instanceof Error ? e.message : 'Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Pack de démarrage</Text>
      <Text style={styles.hint}>
        Créez Famille, Standard, VIP et Presse en une fois — quantités par défaut, modifiables ensuite.
      </Text>
      <View style={styles.chips}>
        {INVITER_GUEST_TYPE_CODES.map((code) => {
          const v = accessVisualForCode(code);
          const done = activeCodes.includes(code);
          return (
            <View
              key={code}
              style={[styles.chip, { backgroundColor: v.soft, opacity: done ? 0.45 : 1 }]}
            >
              <Text style={[styles.chipText, { color: v.accent }]}>{v.label}</Text>
            </View>
          );
        })}
      </View>
      <CtaButton
        label={`Créer ${missing.length} type${missing.length > 1 ? 's' : ''} manquant${missing.length > 1 ? 's' : ''}`}
        variant="secondary"
        onPress={() => void handleCreatePack()}
        disabled={busy}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  hint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.mutedForeground },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.pill },
  chipText: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase' },
});
