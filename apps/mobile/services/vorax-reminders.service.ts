import { Platform } from 'react-native';

const ANDROID_CHANNEL = 'vorax-iq';

export type VoraxReminderResult =
  | { ok: true; notificationId: string }
  | { ok: false; reason: 'unavailable' | 'permission' | 'past' | 'failed' };

async function loadNotifications() {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-notifications');
  } catch {
    return null;
  }
}

/** Notification locale sur l’appareil de l’organisateur — jamais envoyée aux invités. */
export async function scheduleVoraxReminder(input: {
  eventId: string;
  reminderId: string;
  title: string;
  body: string;
  fireAt: Date;
}): Promise<VoraxReminderResult> {
  if (input.fireAt.getTime() <= Date.now()) return { ok: false, reason: 'past' };
  const Notifications = await loadNotifications();
  if (!Notifications) return { ok: false, reason: 'unavailable' };

  try {
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      status = (await Notifications.requestPermissionsAsync()).status;
    }
    if (status !== 'granted') return { ok: false, reason: 'permission' };

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
        name: 'VORAX IQ',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `VORAX IQ · ${input.title}`,
        body: input.body,
        data: { kind: 'vorax_reminder', eventId: input.eventId, reminderId: input.reminderId },
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: input.fireAt,
      },
    });
    return { ok: true, notificationId };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

export async function cancelVoraxReminder(notificationId: string): Promise<void> {
  const Notifications = await loadNotifications();
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    /* ignore */
  }
}
