import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import {
  claimMyPhoneInvitation,
  fetchMyPhoneInvitations,
  phoneInvitationErrorLabel,
  type PhoneInvitation,
} from '@/services/my-phone-invitations.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function formatWhen(iso: string | null): string {
  if (!iso) return 'Date à venir';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Date à venir';
  const day = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

/**
 * Invitations envoyées au numéro WhatsApp vérifié du compte.
 * L'invité n'a pas besoin du lien WhatsApp : l'invitation apparaît ici et s'ajoute en un geste.
 */
export function PhoneInvitationsList() {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [items, setItems] = useState<PhoneInvitation[] | null>(null);
  const [phoneVerified, setPhoneVerified] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!user?.id) {
      setItems([]);
      return;
    }
    try {
      const res = await fetchMyPhoneInvitations();
      setPhoneVerified(res.phoneVerified);
      setItems(res.items);
    } catch {
      setItems([]);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onAdd(item: PhoneInvitation) {
    if (item.mine && item.claimed) {
      router.push('/(tabs)/wallet' as never);
      return;
    }
    setBusyId(item.invitationId);
    setErrors((e) => ({ ...e, [item.invitationId]: '' }));
    const res = await claimMyPhoneInvitation(item.invitationId);
    setBusyId(null);
    if (!res.ok) {
      setErrors((e) => ({ ...e, [item.invitationId]: phoneInvitationErrorLabel(res.reason) }));
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ['wallet-accesses'] });
    await load();
    router.push('/(tabs)/wallet' as never);
  }

  if (!user?.id) return null;

  if (items === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.mutedForeground} />
      </View>
    );
  }

  if (!phoneVerified) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>VOS INVITATIONS</Text>
      {items.length === 0 ? (
        <Text style={styles.empty}>
          Aucune invitation pour le moment. Quand quelqu’un vous invite sur votre numéro WhatsApp, elle
          apparaît ici automatiquement.
        </Text>
      ) : (
        items.map((item) => {
          const inWallet = item.mine && item.claimed;
          const takenElsewhere = item.claimed && !item.mine;
          const busy = busyId === item.invitationId;
          const err = errors[item.invitationId];
          return (
            <View key={item.invitationId} style={styles.card}>
              <View style={styles.row}>
                {item.coverUrl ? (
                  <Image source={{ uri: item.coverUrl }} style={styles.cover} />
                ) : (
                  <View style={[styles.cover, styles.coverEmpty]} />
                )}
                <View style={styles.info}>
                  <Text style={styles.from} numberOfLines={1}>
                    {item.organizerName} vous invite
                  </Text>
                  <Text style={styles.title} numberOfLines={2}>
                    {item.eventTitle}
                  </Text>
                  <Text style={styles.meta} numberOfLines={1}>
                    {formatWhen(item.startsAt)}
                    {item.location ? ` · ${item.location}` : ''}
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                disabled={busy || takenElsewhere}
                onPress={() => void onAdd(item)}
                style={({ pressed }) => [
                  styles.action,
                  inWallet && styles.actionGhost,
                  (pressed || busy) && styles.actionPressed,
                  takenElsewhere && styles.actionDisabled,
                ]}
              >
                {busy ? (
                  <ActivityIndicator color={inWallet ? colors.foreground : colors.background} />
                ) : (
                  <Text style={[styles.actionLabel, inWallet && styles.actionLabelGhost]}>
                    {inWallet
                      ? 'Voir dans Mes accès'
                      : takenElsewhere
                        ? 'Déjà récupérée sur un autre téléphone'
                        : 'Ajouter à mes accès'}
                  </Text>
                )}
              </Pressable>
              {err ? <Text style={styles.error}>{err}</Text> : null}
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  loading: { paddingVertical: spacing.md, alignItems: 'center' as const },
  wrap: { gap: spacing.sm },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.4,
    color: colors.mutedForeground,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: { flexDirection: 'row' as const, gap: spacing.md, alignItems: 'center' as const },
  cover: { width: 56, height: 56, borderRadius: radius.md },
  coverEmpty: { backgroundColor: colors.muted },
  info: { flex: 1, gap: 2 },
  from: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  title: { fontFamily: fonts.display, fontSize: 18, lineHeight: 22, color: colors.foreground },
  meta: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  action: {
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center' as const,
    backgroundColor: colors.foreground,
  },
  actionGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionPressed: { opacity: 0.8 },
  actionDisabled: { opacity: 0.5 },
  actionLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.background },
  actionLabelGhost: { color: colors.foreground },
  error: { fontFamily: fonts.sans, fontSize: 13, color: colors.destructive },
}));
