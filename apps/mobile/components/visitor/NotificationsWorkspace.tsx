import { useRouter, type Href } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useMemo, useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import {
  formatNotificationAge,
  isUnread,
  NOTIFICATION_INBOX_TABS,
  notificationInboxTab,
  resolveNotificationRoute,
  type InboxNotification,
  type NotificationInboxTab,
} from '@/lib/notification-types';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type NotificationGroup = { item: InboxNotification; ids: string[]; unreadIds: string[] };

/**
 * Regroupe les notifications identiques qui se suivent (même type, même texte, même événement) :
 * « dn mamad a ouvert l'invitation Séminaire » ×3 au lieu de trois lignes.
 */
function groupNotifications(list: InboxNotification[]): NotificationGroup[] {
  const groups: NotificationGroup[] = [];
  const keyOf = (n: InboxNotification) => {
    const p = n.payload ?? {};
    const eventId = String(p.eventId ?? p.event_id ?? '');
    return `${n.type}|${n.title}|${n.body ?? ''}|${eventId}`;
  };
  for (const n of list) {
    const last = groups[groups.length - 1];
    if (last && keyOf(last.item) === keyOf(n)) {
      last.ids.push(n.id);
      if (isUnread(n)) {
        last.unreadIds.push(n.id);
        // La ligne affichée reste « non lue » tant qu'une des notifications du groupe l'est.
        if (!isUnread(last.item)) last.item = { ...last.item, readAt: null };
      }
      continue;
    }
    groups.push({ item: n, ids: [n.id], unreadIds: isUnread(n) ? [n.id] : [] });
  }
  return groups;
}

function NotificationRow({
  item,
  count = 1,
  onOpen,
}: {
  item: InboxNotification;
  count?: number;
  onOpen: () => void;
}) {
  const unread = isUnread(item);
  const age = formatNotificationAge(item.createdAt);
  const times = count > 1 ? ` (${count} fois)` : '';
  const a11y = unread
    ? `Non lue. ${item.title}${times}. ${item.body ?? ''}. ${age}`
    : `Lue. ${item.title}${times}. ${item.body ?? ''}. ${age}`;

  return (
    <PressableClean
      style={[styles.row, unread && styles.rowUnread]}
      onPress={onOpen}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ selected: unread }}
    >
      <View style={styles.rowMark} accessibilityElementsHidden>
        <View style={[styles.dot, unread ? styles.dotUnread : styles.dotRead]} />
      </View>
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <BraiseText variant="label" style={styles.rowTitle} numberOfLines={2}>
            {count > 1 ? `${item.title} ×${count}` : item.title}
          </BraiseText>
          {unread ? <Badge label="Non lue" tone="accent" /> : <Badge label="Lue" tone="neutral" />}
        </View>
        {item.body ? (
          <Text style={styles.rowBodyText} numberOfLines={3}>
            {item.body}
          </Text>
        ) : null}
        {age ? <Text style={styles.rowAge}>{age}</Text> : null}
      </View>
    </PressableClean>
  );
}

/** Centre Notifications — Braise, données réelles via useNotifications. */
export function NotificationsWorkspace() {
  useTheme();
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    isLoading,
    isRefreshing,
    refresh,
    markAsRead,
  } = useNotifications();
  const [tab, setTab] = useState<NotificationInboxTab>('all');
  const visible = useMemo(
    () =>
      tab === 'all'
        ? notifications
        : notifications.filter((item) => notificationInboxTab(item.type) === tab),
    [notifications, tab],
  );
  const groups = useMemo(() => groupNotifications(visible), [visible]);

  if (isLoading && notifications.length === 0) {
    return <LoadingState message="Chargement des notifications…" />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={() => void refresh()} tintColor={colors.accent} />
      }
    >
      <SectionHeader
        eyebrow="Compte"
        title="Notifications"
        titleVariant="braise"
        description={
          unreadCount > 0
            ? `${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`
            : 'Confirmations, rappels et alertes'
        }
      />

      <View style={styles.tabs} accessibilityRole="tablist">
        {NOTIFICATION_INBOX_TABS.map((item) => {
          const on = item.id === tab;
          return (
            <PressableClean
              key={item.id}
              style={[styles.tab, on && styles.tabOn]}
              onPress={() => setTab(item.id)}
              pressedOpacity={0.9}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={item.label}
            >
              <Text style={[styles.tabLabel, on && styles.tabLabelOn]}>{item.label}</Text>
            </PressableClean>
          );
        })}
      </View>

      {notifications.length === 0 ? (
        <EmptyState
          icon="notifications"
          title="Aucune notification"
          description="Vous retrouverez ici les confirmations, rappels et informations importantes concernant vos événements."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon="notifications"
          title="Rien dans cet onglet"
          description="Passe à un autre onglet pour voir le reste de tes notifications."
        />
      ) : (
        <SurfaceCard flat style={styles.list}>
          {groups.map(({ item, ids, unreadIds }, index) => (
            <View key={item.id}>
              {index > 0 ? <View style={styles.sep} /> : null}
              <NotificationRow
                item={item}
                count={ids.length}
                onOpen={() => {
                  for (const id of unreadIds) markAsRead(id);
                  router.push(resolveNotificationRoute(item) as Href);
                }}
              />
            </View>
          ))}
        </SurfaceCard>
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  scroll: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tab: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  tabOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  tabLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  tabLabelOn: {
    color: colors.accentText,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  sep: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: 36,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    minHeight: 72,
  },
  rowUnread: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.packageMd,
  },
  rowMark: {
    width: 20,
    paddingTop: 6,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotUnread: {
    backgroundColor: colors.accent,
  },
  dotRead: {
    backgroundColor: colors.borderStrong,
  },
  rowBody: {
    flex: 1,
    gap: 4,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rowTitle: {
    flex: 1,
    color: colors.textPrimary,
  },
  rowBodyText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  rowAge: {
    marginTop: 2,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
}));
