import { useRouter, type Href } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useNotifications } from '@/hooks/useNotifications';
import {
  formatNotificationAge,
  isUnread,
  resolveNotificationRoute,
  type InboxNotification,
} from '@/lib/notification-types';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function NotificationRow({
  item,
  onOpen,
}: {
  item: InboxNotification;
  onOpen: () => void;
}) {
  const unread = isUnread(item);
  const age = formatNotificationAge(item.createdAt);
  const a11y = unread
    ? `Non lue. ${item.title}. ${item.body ?? ''}. ${age}`
    : `Lue. ${item.title}. ${item.body ?? ''}. ${age}`;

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
            {item.title}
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

      {notifications.length === 0 ? (
        <EmptyState
          icon="notifications"
          title="Aucune notification"
          description="Vous retrouverez ici les confirmations, rappels et informations importantes concernant vos événements."
        />
      ) : (
        <SurfaceCard flat style={styles.list}>
          {notifications.map((item, index) => (
            <View key={item.id}>
              {index > 0 ? <View style={styles.sep} /> : null}
              <NotificationRow
                item={item}
                onOpen={() => {
                  if (isUnread(item)) markAsRead(item.id);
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
