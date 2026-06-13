import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { CtaButton } from '@/components/ux/CtaButton';
import { buildEmailSubject, buildShareMessage } from '@/lib/distribution-share';
import { hapticLight } from '@/lib/haptics';
import {
  enqueueInviterDistributions,
  listDistributionQueue,
  markInvitationsDistributed,
} from '@/services/distribution.service';
import type { DistributionCard } from '@/types/distribution';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Filter = 'all' | 'pending' | 'sent' | 'guest' | 'team';

type Props = {
  eventId: string;
  eventTitle: string;
  onRefresh?: () => void;
};

const ACCENT = '#D4AF37';

export function DistributionCenter({ eventId, eventTitle, onRefresh }: Props) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [useEmail, setUseEmail] = useState(true);
  const [useWhatsapp, setUseWhatsapp] = useState(true);

  const queueQuery = useQuery({
    queryKey: ['distribution-queue', eventId],
    queryFn: () => listDistributionQueue(eventId),
    enabled: !!eventId,
  });

  const summary = queueQuery.data;
  const cards = useMemo(() => {
    const list = summary?.cards ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((c) => {
      if (filter === 'pending' && !c.pending) return false;
      if (filter === 'sent' && c.pending) return false;
      if (filter === 'guest' && c.kind !== 'guest') return false;
      if (filter === 'team' && c.kind !== 'team') return false;
      if (!q) return true;
      return (
        c.displayName.toLowerCase().includes(q) ||
        c.accessLabel.toLowerCase().includes(q) ||
        c.accessCode.toLowerCase().includes(q) ||
        (c.phone ?? '').includes(q)
      );
    });
  }, [summary?.cards, filter, search]);

  const pendingGuests = (summary?.cards ?? []).filter((c) => c.kind === 'guest' && c.pending);

  async function refreshAll() {
    await queueQuery.refetch();
    onRefresh?.();
    void queryClient.invalidateQueries({ queryKey: ['hub-invitations', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['hub-participants', eventId] });
  }

  async function onCopy(card: DistributionCard) {
    hapticLight();
    await Clipboard.setStringAsync(card.shareLink);
    if (card.kind === 'guest' && card.pending) {
      await markInvitationsDistributed(eventId, [card.id]);
      await refreshAll();
    }
    Alert.alert('Copié', 'Lien copié dans le presse-papiers.');
  }

  async function onWhatsApp(card: DistributionCard) {
    hapticLight();
    const message = buildShareMessage(card, eventTitle);
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    await Linking.openURL(url);
    if (card.kind === 'guest' && card.pending) {
      await markInvitationsDistributed(eventId, [card.id]);
      await refreshAll();
    }
  }

  async function onEmail(card: DistributionCard) {
    hapticLight();
    const message = buildShareMessage(card, eventTitle);
    const subject = encodeURIComponent(buildEmailSubject(eventTitle, card.kind));
    const body = encodeURIComponent(message);
    const to = card.email ? encodeURIComponent(card.email) : '';
    const mailto = `mailto:${to}?subject=${subject}&body=${body}`;
    const canOpen = await Linking.canOpenURL(mailto);
    if (canOpen) {
      await Linking.openURL(mailto);
    } else {
      await Clipboard.setStringAsync(message);
      Alert.alert('Email', 'Message copié — collez dans votre client mail.');
    }
    if (card.kind === 'guest' && card.pending) {
      await markInvitationsDistributed(eventId, [card.id]);
      await refreshAll();
    }
  }

  async function onShare(card: DistributionCard) {
    hapticLight();
    await Share.share({
      title: card.kind === 'team' ? 'Badge équipe' : 'Invitation',
      message: buildShareMessage(card, eventTitle),
      url: card.shareLink,
    });
    if (card.kind === 'guest' && card.pending) {
      await markInvitationsDistributed(eventId, [card.id]);
      await refreshAll();
    }
  }

  async function onSendAllPending() {
    const ids = pendingGuests.map((c) => c.id);
    if (ids.length === 0) {
      Alert.alert('Distribution', 'Aucun invité en attente.');
      return;
    }

    const channels: ('whatsapp' | 'email')[] = [
      ...(useWhatsapp ? (['whatsapp'] as const) : []),
      ...(useEmail ? (['email'] as const) : []),
    ];

    setBusy(true);
    try {
      if (channels.length > 0) {
        await enqueueInviterDistributions(eventId, ids, channels);
      } else {
        await markInvitationsDistributed(eventId, ids);
      }
      await refreshAll();
      Alert.alert(
        'Distribution lancée',
        `${ids.length} carte${ids.length > 1 ? 's' : ''} marquée${ids.length > 1 ? 's' : ''} comme distribuée${ids.length > 1 ? 's' : ''}.`,
      );
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Distribution impossible');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <View style={styles.mission}>
        <Text style={styles.missionEyebrow}>Centre de distribution</Text>
        <Text style={styles.missionTitle}>Envoyez les cartes ici</Text>
        <Text style={styles.missionHint}>
          Tous les invités enregistrés et les badges équipe apparaissent ci-dessous.
          WhatsApp, email ou copie de lien — un geste par personne.
        </Text>
      </View>

      {summary ? (
        <HubStatRow>
          <HubStatPair label="Total" value={String(summary.total)} />
          <HubStatPair label="En attente" value={String(summary.pending)} />
          <HubStatPair label="Envoyés" value={String(summary.sent)} />
        </HubStatRow>
      ) : null}

      <TextInput
        style={styles.search}
        placeholder="Rechercher nom, type, code…"
        placeholderTextColor={colors.textMuted}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filters}>
        {(
          [
            ['all', 'Tous'],
            ['pending', 'En attente'],
            ['sent', 'Envoyés'],
            ['guest', 'Invités'],
            ['team', 'Équipe'],
          ] as const
        ).map(([id, label]) => (
          <PressableClean
            key={id}
            style={[styles.filterChip, filter === id && styles.filterChipActive]}
            onPress={() => setFilter(id)}
          >
            <Text style={[styles.filterTxt, filter === id && styles.filterTxtActive]}>{label}</Text>
          </PressableClean>
        ))}
      </View>

      {pendingGuests.length > 0 ? (
        <View style={styles.batch}>
          <Text style={styles.batchTitle}>
            Envoi groupé · {pendingGuests.length} invité{pendingGuests.length > 1 ? 's' : ''}
          </Text>
          <View style={styles.channelRow}>
            <ChannelToggle
              label="WhatsApp"
              active={useWhatsapp}
              onPress={() => setUseWhatsapp((v) => !v)}
            />
            <ChannelToggle
              label="Email"
              active={useEmail}
              onPress={() => setUseEmail((v) => !v)}
            />
          </View>
          <CtaButton
            label={busy ? 'Envoi…' : `Tout envoyer (${pendingGuests.length})`}
            onPress={() => void onSendAllPending()}
            disabled={busy}
          />
        </View>
      ) : null}

      {queueQuery.isLoading ? (
        <Text style={styles.empty}>Chargement…</Text>
      ) : cards.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Aucune carte à distribuer</Text>
          <Text style={styles.emptyHint}>
            Ajoutez des invités dans Invitations et votre équipe dans Équipe & badges — ils
            apparaîtront ici automatiquement.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {cards.map((card) => (
            <DistributionCardRow
              key={`${card.kind}-${card.id}`}
              card={card}
              onCopy={() => void onCopy(card)}
              onWhatsApp={() => void onWhatsApp(card)}
              onEmail={() => void onEmail(card)}
              onShare={() => void onShare(card)}
            />
          ))}
        </View>
      )}
    </>
  );
}

function ChannelToggle({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={[styles.channelChip, active && styles.channelChipActive]}
      onPress={onPress}
    >
      <Text style={[styles.channelTxt, active && styles.channelTxtActive]}>{label}</Text>
    </PressableClean>
  );
}

function DistributionCardRow({
  card,
  onCopy,
  onWhatsApp,
  onEmail,
  onShare,
}: {
  card: DistributionCard;
  onCopy: () => void;
  onWhatsApp: () => void;
  onEmail: () => void;
  onShare: () => void;
}) {
  return (
    <View style={[styles.card, card.pending && styles.cardPending]}>
      <View style={styles.cardHead}>
        <View style={styles.cardIdentity}>
          <Text style={styles.cardName}>{card.displayName}</Text>
          <Text style={styles.cardMeta}>
            {card.kind === 'team' ? 'Équipe' : 'Invité'} · {card.accessLabel}
          </Text>
          {card.phone ? <Text style={styles.cardContact}>{card.phone}</Text> : null}
        </View>
        <View style={[styles.statusPill, card.pending && styles.statusPending]}>
          <Text style={styles.statusTxt}>{card.statusLabel}</Text>
        </View>
      </View>
      <Text style={styles.code}>{card.accessCode}</Text>
      <View style={styles.actions}>
        <ActionChip icon="logo-whatsapp" label="WhatsApp" onPress={onWhatsApp} />
        <ActionChip icon="copy-outline" label="Copier" onPress={onCopy} />
        <ActionChip icon="mail-outline" label="Email" onPress={onEmail} />
        <ActionChip icon="share-outline" label="Partager" onPress={onShare} />
      </View>
    </View>
  );
}

function ActionChip({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableClean style={styles.actionChip} onPress={onPress} pressedOpacity={0.88}>
      <Ionicons name={icon} size={14} color={colors.foreground} />
      <Text style={styles.actionLabel}>{label}</Text>
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  mission: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  missionEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: ACCENT,
  },
  missionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.foreground,
  },
  missionHint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
    backgroundColor: colors.background,
    marginBottom: spacing.sm,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  filterChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  filterChipActive: {
    borderColor: ACCENT,
    backgroundColor: `${ACCENT}18`,
  },
  filterTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  filterTxtActive: { color: colors.foreground },
  batch: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  batchTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  channelRow: { flexDirection: 'row', gap: spacing.sm },
  channelChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  channelChipActive: {
    borderColor: ACCENT,
    backgroundColor: `${ACCENT}15`,
  },
  channelTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  channelTxtActive: { color: colors.foreground },
  list: { gap: spacing.sm, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardPending: { borderColor: `${ACCENT}55` },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardIdentity: { flex: 1, minWidth: 0 },
  cardName: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  cardMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  cardContact: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.foreground,
    marginTop: 2,
  },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusPending: {
    borderColor: ACCENT,
    backgroundColor: `${ACCENT}12`,
  },
  statusTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.foreground,
  },
  code: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.mutedForeground,
    letterSpacing: 0.5,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  actionLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.foreground,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    padding: spacing.lg,
  },
  emptyBox: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  emptyHint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
});
