import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { tierVisualForCode } from '@/lib/ticket-type-visuals';
import {
  createStarterTicketPack,
  formatTicketTypeError,
} from '@/services/ticket-types.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  existingCodes: string[];
  onCreated: () => void;
};

const PACK_CODES = ['standard', 'vip', 'vvip'] as const;

export function TicketStarterPack({ eventId, existingCodes, onCreated }: Props) {
  useTheme();
  const [busy, setBusy] = useState(false);
  const missing = PACK_CODES.filter((c) => !existingCodes.includes(c));

  if (missing.length === 0) return null;

  async function handleCreatePack() {
    setBusy(true);
    try {
      const created = await createStarterTicketPack(eventId);
      if (created.length === 0) {
        Alert.alert('Pack déjà en place', 'Standard, VIP et VVIP existent déjà.');
      } else {
        onCreated();
      }
    } catch (e) {
      Alert.alert('Création impossible', formatTicketTypeError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Modèles de billets</Text>
      <Text style={styles.hint}>
        Créez Standard, VIP et VVIP en une fois — prix et stock par défaut, modifiables ensuite.
      </Text>
      <View style={styles.chips}>
        {PACK_CODES.map((code) => {
          const v = tierVisualForCode(code);
          const done = existingCodes.includes(code);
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

const styles = createThemedStyles(() => ({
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
}));
