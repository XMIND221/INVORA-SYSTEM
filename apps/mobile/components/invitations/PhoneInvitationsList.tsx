import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, TextInput, View, type ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { officialAccessName } from '@/lib/access-catalog/accessTheme';
import { createVariantCoverForLabel } from '@/lib/create-variant-covers';
import { eventMediaPublicUrl, isEventMediaStoragePath } from '@/services/cover-upload.service';
import {
  claimMyPhoneInvitation,
  fetchMyPhoneInvitations,
  phoneInvitationErrorLabel,
  type PhoneInvitation,
} from '@/services/my-phone-invitations.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Filter = 'all' | 'todo' | 'added';
type ItemState = 'todo' | 'added' | 'elsewhere';

const DAY_MS = 86_400_000;

function itemState(item: PhoneInvitation): ItemState {
  if (item.mine && item.claimed) return 'added';
  if (item.claimed) return 'elsewhere';
  return 'todo';
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function dayDiff(iso: string | null): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return Math.round((startOfDay(d) - startOfDay(new Date())) / DAY_MS);
}

function countdownLabel(iso: string | null): string | null {
  const diff = dayDiff(iso);
  if (diff === null) return null;
  if (diff < 0) return 'En cours';
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Demain';
  if (diff < 7) return `Dans ${diff} jours`;
  if (diff < 14) return 'Dans 1 semaine';
  if (diff < 60) return `Dans ${Math.round(diff / 7)} semaines`;
  return `Dans ${Math.round(diff / 30)} mois`;
}

function groupLabel(iso: string | null): string {
  const diff = dayDiff(iso);
  if (diff === null) return 'Date à venir';
  if (diff <= 0) return "Aujourd'hui";
  if (diff < 7) return 'Cette semaine';
  if (diff < 31) return 'Ce mois-ci';
  return 'Plus tard';
}

const GROUP_ORDER = ["Aujourd'hui", 'Cette semaine', 'Ce mois-ci', 'Plus tard', 'Date à venir'];

function dateParts(iso: string | null): { day: string; month: string; time: string } | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return {
    day: String(d.getDate()),
    month: d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '').toUpperCase(),
    time: d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
  };
}

function coverSource(item: PhoneInvitation): ImageSourcePropType | undefined {
  const raw = item.coverUrl?.trim();
  if (raw) {
    if (/^https?:\/\//i.test(raw)) return { uri: raw };
    if (isEventMediaStoragePath(raw)) return { uri: eventMediaPublicUrl(raw) };
  }
  return createVariantCoverForLabel(item.category);
}

function accessLabel(code: string): string {
  const official = officialAccessName(code);
  if (official) return official;
  if (!code || code === 'standard') return 'Invité';
  return code.charAt(0).toUpperCase() + code.slice(1).replace(/[_-]+/g, ' ');
}

type Props = {
  /** Change pour forcer un rechargement (tirer pour actualiser). */
  refreshKey?: number;
  onLoaded?: () => void;
};

/**
 * Boîte de réception de l'onglet Accès : invitations enregistrées sur le numéro WhatsApp
 * vérifié du compte. Résumé, filtres, recherche, groupes par date, ajout en un geste.
 */
export function PhoneInvitationsList({ refreshKey = 0, onLoaded }: Props) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [items, setItems] = useState<PhoneInvitation[] | null>(null);
  const [phoneVerified, setPhoneVerified] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!user?.id) {
      setItems([]);
      onLoaded?.();
      return;
    }
    try {
      const res = await fetchMyPhoneInvitations();
      setPhoneVerified(res.phoneVerified);
      setItems(res.items);
    } catch {
      setItems((prev) => prev ?? []);
    } finally {
      onLoaded?.();
    }
  }, [user?.id, onLoaded]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    if (refreshKey > 0) void load();
  }, [refreshKey, load]);

  const counts = useMemo(() => {
    const list = items ?? [];
    return {
      all: list.length,
      todo: list.filter((i) => itemState(i) === 'todo').length,
      added: list.filter((i) => itemState(i) === 'added').length,
    };
  }, [items]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (items ?? []).filter((i) => {
      const s = itemState(i);
      if (filter === 'todo' && s !== 'todo') return false;
      if (filter === 'added' && s !== 'added') return false;
      if (!q) return true;
      return [i.eventTitle, i.organizerName, i.location ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
    const map = new Map<string, PhoneInvitation[]>();
    for (const item of list) {
      const g = groupLabel(item.startsAt);
      map.set(g, [...(map.get(g) ?? []), item]);
    }
    return GROUP_ORDER.filter((g) => map.has(g)).map((g) => ({ label: g, items: map.get(g)! }));
  }, [items, filter, query]);

  async function claimOne(item: PhoneInvitation): Promise<boolean> {
    setBusyIds((b) => [...b, item.invitationId]);
    setErrors((e) => ({ ...e, [item.invitationId]: '' }));
    const res = await claimMyPhoneInvitation(item.invitationId);
    setBusyIds((b) => b.filter((id) => id !== item.invitationId));
    if (!res.ok) {
      setErrors((e) => ({ ...e, [item.invitationId]: phoneInvitationErrorLabel(res.reason) }));
      return false;
    }
    return true;
  }

  async function afterClaim() {
    await queryClient.invalidateQueries({ queryKey: ['wallet-accesses'] });
    await load();
  }

  async function onPrimary(item: PhoneInvitation) {
    if (itemState(item) === 'added') {
      router.push('/(tabs)/wallet' as never);
      return;
    }
    if (await claimOne(item)) await afterClaim();
  }

  async function onAddAll() {
    const todo = (items ?? []).filter((i) => itemState(i) === 'todo');
    for (const item of todo) {
      await claimOne(item);
    }
    await afterClaim();
  }

  if (!user?.id) return null;

  if (items === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.mutedForeground} />
      </View>
    );
  }

  if (!phoneVerified) {
    return (
      <View style={styles.notice}>
        <Ionicons name="logo-whatsapp" size={20} color={colors.foreground} />
        <View style={styles.noticeText}>
          <Text style={styles.noticeTitle}>Recevez vos invitations ici</Text>
          <Text style={styles.noticeBody}>
            Connectez-vous avec votre numéro WhatsApp : chaque invitation enregistrée sur ce numéro
            apparaîtra ici automatiquement.
          </Text>
        </View>
      </View>
    );
  }

  const bulkBusy = busyIds.length > 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.summary}>
        <SummaryStat value={counts.all} label={counts.all > 1 ? 'Invitations' : 'Invitation'} />
        <View style={styles.summaryDivider} />
        <SummaryStat value={counts.todo} label="À ajouter" strong={counts.todo > 0} />
        <View style={styles.summaryDivider} />
        <SummaryStat value={counts.added} label="Dans mes accès" />
      </View>

      {counts.all === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="mail-open-outline" size={28} color={colors.mutedForeground} />
          <Text style={styles.emptyTitle}>Aucune invitation pour le moment</Text>
          <Text style={styles.emptyBody}>
            Dès qu’un organisateur vous enregistre avec votre numéro, l’invitation arrive ici, avec une
            notification.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.toolbar}>
            <View style={styles.segments}>
              {(
                [
                  ['all', 'Tout', counts.all],
                  ['todo', 'À ajouter', counts.todo],
                  ['added', 'Ajoutées', counts.added],
                ] as const
              ).map(([id, label, n]) => {
                const active = filter === id;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setFilter(id)}
                    style={[styles.segment, active && styles.segmentActive]}
                  >
                    <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                      {label}
                      {n > 0 ? ` · ${n}` : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {counts.all > 3 ? (
              <View style={styles.search}>
                <Ionicons name="search" size={16} color={colors.mutedForeground} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Événement, organisateur, lieu"
                  placeholderTextColor={colors.mutedForeground}
                  style={styles.searchInput}
                  autoCorrect={false}
                />
                {query ? (
                  <Pressable accessibilityLabel="Effacer" onPress={() => setQuery('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={16} color={colors.mutedForeground} />
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </View>

          {counts.todo > 1 && filter !== 'added' ? (
            <Pressable
              accessibilityRole="button"
              disabled={bulkBusy}
              onPress={() => void onAddAll()}
              style={({ pressed }) => [styles.addAll, (pressed || bulkBusy) && styles.pressed]}
            >
              {bulkBusy ? (
                <ActivityIndicator color={colors.background} />
              ) : (
                <>
                  <Ionicons name="add-circle" size={18} color={colors.background} />
                  <Text style={styles.addAllLabel}>Tout ajouter à mes accès ({counts.todo})</Text>
                </>
              )}
            </Pressable>
          ) : null}

          {groups.length === 0 ? (
            <Text style={styles.noResult}>Aucune invitation ne correspond.</Text>
          ) : (
            groups.map((group) => (
              <View key={group.label} style={styles.group}>
                <Text style={styles.groupLabel}>{group.label.toUpperCase()}</Text>
                {group.items.map((item) => (
                  <InvitationCard
                    key={item.invitationId}
                    item={item}
                    busy={busyIds.includes(item.invitationId)}
                    error={errors[item.invitationId]}
                    onPrimary={() => void onPrimary(item)}
                  />
                ))}
              </View>
            ))
          )}
        </>
      )}
    </View>
  );
}

function SummaryStat({ value, label, strong }: { value: number; label: string; strong?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, strong && styles.statValueStrong]}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function InvitationCard({
  item,
  busy,
  error,
  onPrimary,
}: {
  item: PhoneInvitation;
  busy: boolean;
  error?: string;
  onPrimary: () => void;
}) {
  const state = itemState(item);
  const parts = dateParts(item.startsAt);
  const countdown = countdownLabel(item.startsAt);
  const cover = coverSource(item);

  return (
    <View style={[styles.card, state === 'elsewhere' && styles.cardMuted]}>
      <View style={styles.cardTop}>
        <View style={styles.coverWrap}>
          {cover ? <Image source={cover} style={styles.cover} /> : <View style={[styles.cover, styles.coverEmpty]} />}
          {parts ? (
            <View style={styles.dateChip}>
              <Text style={styles.dateDay}>{parts.day}</Text>
              <Text style={styles.dateMonth}>{parts.month}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.info}>
          <View style={styles.badges}>
            {state === 'added' ? (
              <Badge icon="checkmark-circle" label="Dans mes accès" tone="ok" />
            ) : state === 'elsewhere' ? (
              <Badge icon="phone-portrait-outline" label="Autre téléphone" tone="muted" />
            ) : (
              <Badge icon="sparkles" label="Nouvelle" tone="new" />
            )}
            {countdown ? <Badge label={countdown} tone="muted" /> : null}
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {item.eventTitle}
          </Text>
          <Text style={styles.from} numberOfLines={1}>
            Par {item.organizerName}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Meta icon="time-outline" text={parts ? parts.time : 'Heure à venir'} />
        <Meta icon="pricetag-outline" text={accessLabel(item.accessTypeCode)} />
        {item.location ? <Meta icon="location-outline" text={item.location} flex /> : null}
      </View>

      {state !== 'elsewhere' ? (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={onPrimary}
          style={({ pressed }) => [
            styles.action,
            state === 'added' && styles.actionGhost,
            (pressed || busy) && styles.pressed,
          ]}
        >
          {busy ? (
            <ActivityIndicator color={state === 'added' ? colors.foreground : colors.background} />
          ) : (
            <>
              <Ionicons
                name={state === 'added' ? 'qr-code-outline' : 'add-circle-outline'}
                size={18}
                color={state === 'added' ? colors.foreground : colors.background}
              />
              <Text style={[styles.actionLabel, state === 'added' && styles.actionLabelGhost]}>
                {state === 'added' ? 'Ouvrir mon accès' : 'Ajouter à mes accès'}
              </Text>
            </>
          )}
        </Pressable>
      ) : (
        <Text style={styles.elsewhere}>
          Cette invitation a déjà été récupérée sur un autre téléphone. Contactez l’organisateur si ce
          n’était pas vous.
        </Text>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

function Badge({
  icon,
  label,
  tone,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  tone: 'ok' | 'new' | 'muted';
}) {
  return (
    <View style={[styles.badge, tone === 'new' && styles.badgeNew, tone === 'ok' && styles.badgeOk]}>
      {icon ? (
        <Ionicons
          name={icon}
          size={12}
          color={tone === 'new' ? colors.background : tone === 'ok' ? colors.success : colors.mutedForeground}
        />
      ) : null}
      <Text
        style={[styles.badgeLabel, tone === 'new' && styles.badgeLabelNew, tone === 'ok' && styles.badgeLabelOk]}
      >
        {label}
      </Text>
    </View>
  );
}

function Meta({ icon, text, flex }: { icon: keyof typeof Ionicons.glyphMap; text: string; flex?: boolean }) {
  return (
    <View style={[styles.meta, flex && styles.metaFlex]}>
      <Ionicons name={icon} size={14} color={colors.mutedForeground} />
      <Text style={styles.metaText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  loading: { paddingVertical: spacing.lg, alignItems: 'center' as const },
  wrap: { gap: spacing.md },
  pressed: { opacity: 0.8 },

  notice: {
    flexDirection: 'row' as const,
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  noticeText: { flex: 1, gap: 4 },
  noticeTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  noticeBody: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.mutedForeground },

  summary: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingVertical: spacing.md,
  },
  summaryDivider: { width: 1, alignSelf: 'stretch' as const, backgroundColor: colors.border },
  stat: { flex: 1, alignItems: 'center' as const, gap: 2, paddingHorizontal: 4 },
  statValue: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: colors.mutedForeground },
  statValueStrong: { color: colors.foreground },
  statLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },

  empty: {
    alignItems: 'center' as const,
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  emptyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground, textAlign: 'center' as const },
  emptyBody: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
    textAlign: 'center' as const,
  },

  toolbar: { gap: spacing.sm },
  segments: {
    flexDirection: 'row' as const,
    padding: 4,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: { flex: 1, paddingVertical: 9, borderRadius: radius.md, alignItems: 'center' as const },
  segmentActive: { backgroundColor: colors.foreground },
  segmentLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.mutedForeground },
  segmentLabelActive: { color: colors.background },
  search: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
  },

  addAll: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.sm,
    borderRadius: radius.lg,
    paddingVertical: 13,
    backgroundColor: colors.foreground,
  },
  addAllLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.background },
  noResult: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground, textAlign: 'center' as const },

  group: { gap: spacing.sm },
  groupLabel: { fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1.4, color: colors.mutedForeground },

  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    padding: spacing.md,
    gap: spacing.md,
  },
  cardMuted: { opacity: 0.75 },
  cardTop: { flexDirection: 'row' as const, gap: spacing.md },
  coverWrap: { width: 84, height: 104 },
  cover: { width: 84, height: 104, borderRadius: radius.md },
  coverEmpty: { backgroundColor: colors.border },
  dateChip: {
    position: 'absolute' as const,
    left: 6,
    bottom: 6,
    minWidth: 38,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignItems: 'center' as const,
    backgroundColor: colors.background,
  },
  dateDay: { fontFamily: fonts.display, fontSize: 17, lineHeight: 19, color: colors.foreground },
  dateMonth: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, color: colors.mutedForeground },
  info: { flex: 1, gap: 6 },
  badges: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 6 },
  badge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeNew: { backgroundColor: colors.foreground, borderColor: colors.foreground },
  badgeOk: { borderColor: colors.success },
  badgeLabel: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.mutedForeground },
  badgeLabelNew: { color: colors.background },
  badgeLabelOk: { color: colors.success },
  title: { fontFamily: fonts.display, fontSize: 19, lineHeight: 23, color: colors.foreground },
  from: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },

  metaRow: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.md },
  meta: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 5 },
  metaFlex: { flexShrink: 1 },
  metaText: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, flexShrink: 1 },

  action: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingVertical: 12,
    backgroundColor: colors.foreground,
  },
  actionGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  actionLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.background },
  actionLabelGhost: { color: colors.foreground },
  elsewhere: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.mutedForeground },
  error: { fontFamily: fonts.sans, fontSize: 13, color: colors.destructive },
}));
