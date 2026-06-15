import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  addEventGuest,
  listGuestAccessTypes,
  type GuestAccessTypeOption,
} from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  onAdded?: () => void;
};

export function AddGuestPanel({ eventId, onAdded }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [types, setTypes] = useState<GuestAccessTypeOption[]>([]);
  const [typeIndex, setTypeIndex] = useState(0);

  useEffect(() => {
    void listGuestAccessTypes(eventId)
      .then(setTypes)
      .catch(() => setTypes([]));
  }, [eventId]);

  const selected = types[typeIndex] ?? types[0];
  const quotaFull = selected && selected.configured > 0 && selected.remaining <= 0;

  async function onSubmit() {
    if (!selected) {
      Alert.alert('Type d\'accès', 'Configurez d\'abord les capacités invités.');
      return;
    }
    setBusy(true);
    try {
      const result = await addEventGuest(eventId, {
        firstName,
        lastName,
        phone,
        email: email.trim() || undefined,
        accessTypeCode: selected.code,
      });
      if (result.errors?.length) {
        Alert.alert('Invitation', result.errors[0]);
        return;
      }
      setFirstName('');
      setLastName('');
      setPhone('');
      setEmail('');
      void queryClient.invalidateQueries({ queryKey: ['hub-invitations', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['hub-participants', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['event-guests', eventId] });
      void listGuestAccessTypes(eventId).then(setTypes);
      onAdded?.();
      Alert.alert('Invité ajouté', `${result.guest?.guestName ?? 'Invité'} · ${selected.label}`);
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Ajout impossible');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Ajouter un invité</Text>

      {types.length > 0 ? (
        <View style={styles.typeRow}>
          {types.map((t, idx) => (
            <Pressable
              key={t.code}
              style={[styles.typeChip, idx === typeIndex && styles.typeChipActive]}
              onPress={() => setTypeIndex(idx)}
            >
              <Text style={[styles.typeLabel, idx === typeIndex && styles.typeLabelActive]}>
                {t.label}
              </Text>
              <Text style={[styles.typeHint, idx === typeIndex && styles.typeHintActive]}>
                {t.configured > 0
                  ? `${t.issued}/${t.configured}`
                  : `${t.issued} ajouté${t.issued > 1 ? 's' : ''}`}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <Text style={styles.hint}>
          Aucun type configuré — activez les capacités ci-dessus.
        </Text>
      )}

      {quotaFull ? (
        <Text style={styles.warn}>
          Quota atteint pour {selected.label}.{' '}
          <Text
            style={styles.link}
            onPress={() =>
              router.push(`/(tabs)/evenements/${eventId}/invitations` as never)
            }
          >
            Augmenter la capacité
          </Text>
        </Text>
      ) : null}

      <TextInput
        style={styles.input}
        placeholder="Prénom"
        placeholderTextColor={colors.textMuted}
        value={firstName}
        onChangeText={setFirstName}
      />
      <TextInput
        style={styles.input}
        placeholder="Nom"
        placeholderTextColor={colors.textMuted}
        value={lastName}
        onChangeText={setLastName}
      />
      <TextInput
        style={styles.input}
        placeholder="Téléphone"
        placeholderTextColor={colors.textMuted}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Email (optionnel)"
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <CtaButton
        label="Ajouter l'invité"
        onPress={() => void onSubmit()}
        disabled={busy || quotaFull || types.length === 0}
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
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  typeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  typeChipActive: {
    borderColor: colors.foreground,
    backgroundColor: colors.foreground,
  },
  typeLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
  },
  typeLabelActive: {
    color: colors.primaryForeground,
  },
  typeHint: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  typeHintActive: {
    color: colors.primaryForeground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  warn: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: '#EF4444',
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    textDecorationLine: 'underline',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
});
