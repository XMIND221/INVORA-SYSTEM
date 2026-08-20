import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import type { InboxNotification } from '@/lib/notification-types';

function mapRow(row: Record<string, unknown>): InboxNotification {
  return {
    id: String(row.id),
    type: String(row.type ?? ''),
    title: String(row.title ?? 'Notification'),
    body: (row.body as string | null) ?? null,
    payload: (row.payload as Record<string, unknown> | null) ?? null,
    readAt: (row.read_at as string | null) ?? (row.readAt as string | null) ?? null,
    createdAt: String(row.created_at ?? row.createdAt ?? ''),
  };
}

export async function getNotifications(limit = 50): Promise<InboxNotification[]> {
  const { data, error } = await supabase.rpc('list_my_notifications', {
    p_limit: limit,
  });
  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de charger les notifications.');
  return ((data ?? []) as Record<string, unknown>[]).map(mapRow);
}

export async function getUnreadCount(): Promise<number> {
  const { data, error } = await supabase.rpc('count_my_unread_notifications');
  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de compter les non lues.');
  return Number(data ?? 0);
}

export async function markAsRead(notificationId: string): Promise<void> {
  const { error } = await supabase.rpc('mark_notification_read', {
    p_notification_id: notificationId,
  });
  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de marquer comme lue.');
}

export async function markAllAsRead(): Promise<number> {
  const { data, error } = await supabase.rpc('mark_all_notifications_read');
  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de tout marquer comme lu.');
  return Number(data ?? 0);
}

export async function registerPushToken(expoPushToken: string, platform?: string): Promise<void> {
  const { error } = await supabase.rpc('register_push_token', {
    p_expo_push_token: expoPushToken,
    p_platform: platform ?? null,
  });
  if (error) throw new Error(getSupabaseMessage(error) || 'Enregistrement push impossible.');
}

export async function unregisterPushToken(expoPushToken: string): Promise<void> {
  const { error } = await supabase.rpc('unregister_push_token', {
    p_expo_push_token: expoPushToken,
  });
  if (error) throw new Error(getSupabaseMessage(error) || 'Désactivation push impossible.');
}
