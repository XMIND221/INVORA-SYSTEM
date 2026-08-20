import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { computeAgendaReminderFireAt } from '@/lib/agenda-reminders';
import type { CalendarEvent } from '@/lib/calendar-types';

const STORAGE_KEY = 'agenda.reminder.notificationIds';
const ANDROID_CHANNEL = 'agenda-reminders';

type IdMap = Record<string, string>;

export type AgendaReminderPermission = 'granted' | 'denied' | 'undetermined' | 'unavailable';

async function loadMap(): Promise<IdMap> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as IdMap;
  } catch {
    return {};
  }
}

async function saveMap(map: IdMap): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* soft-fail */
  }
}

async function loadNotifications() {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-notifications');
  } catch {
    return null;
  }
}

export async function getAgendaReminderPermission(): Promise<AgendaReminderPermission> {
  const Notifications = await loadNotifications();
  if (!Notifications) return 'unavailable';
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status === 'granted') return 'granted';
    if (status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'unavailable';
  }
}

/**
 * Demande la permission locale (sans enregistrer de push token).
 * Soft-fail : jamais d’exception fatale.
 */
export async function ensureAgendaReminderPermission(
  requestIfNeeded = true,
): Promise<AgendaReminderPermission> {
  const Notifications = await loadNotifications();
  if (!Notifications) return 'unavailable';

  try {
    const current = await Notifications.getPermissionsAsync();
    let status = current.status;
    if (status !== 'granted' && requestIfNeeded) {
      const requested = await Notifications.requestPermissionsAsync();
      status = requested.status;
    }

    if (status === 'granted' && Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
        name: 'Rappels agenda',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    if (status === 'granted') return 'granted';
    if (status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'unavailable';
  }
}

export async function cancelAgendaReminder(eventId: string): Promise<void> {
  const Notifications = await loadNotifications();
  const map = await loadMap();
  const existing = map[eventId];
  if (existing && Notifications) {
    try {
      await Notifications.cancelScheduledNotificationAsync(existing);
    } catch {
      /* ignore */
    }
  }
  if (existing) {
    delete map[eventId];
    await saveMap(map);
  }
}

/**
 * Annule l’ancien rappel puis programme le nouveau si applicable.
 * Ne programme jamais dans le passé. Soft-fail permissions.
 */
export async function syncAgendaReminder(
  event: CalendarEvent,
  options?: { requestPermission?: boolean },
): Promise<{
  scheduled: boolean;
  permission: AgendaReminderPermission;
  skippedReason?: string;
}> {
  await cancelAgendaReminder(event.id);

  if (event.reminderMinutes == null) {
    return { scheduled: false, permission: await getAgendaReminderPermission(), skippedReason: 'no_reminder' };
  }

  const fireAt = computeAgendaReminderFireAt(event);
  if (!fireAt) {
    return {
      scheduled: false,
      permission: await getAgendaReminderPermission(),
      skippedReason: 'past_or_invalid',
    };
  }

  const requestPermission = options?.requestPermission !== false;
  const permission = await ensureAgendaReminderPermission(requestPermission);
  if (permission !== 'granted') {
    return { scheduled: false, permission, skippedReason: 'permission' };
  }

  const Notifications = await loadNotifications();
  if (!Notifications) {
    return { scheduled: false, permission: 'unavailable', skippedReason: 'unavailable' };
  }

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Rappel INVORA',
        body: event.title,
        data: { kind: 'agenda_reminder', eventId: event.id },
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireAt,
      },
    });

    const map = await loadMap();
    map[event.id] = notificationId;
    await saveMap(map);

    return { scheduled: true, permission: 'granted' };
  } catch {
    return { scheduled: false, permission: 'granted', skippedReason: 'schedule_failed' };
  }
}

/** Resynchronise tous les événements (après login / cold start). */
export async function resyncAllAgendaReminders(events: CalendarEvent[]): Promise<void> {
  for (const event of events) {
    try {
      await syncAgendaReminder(event, { requestPermission: false });
    } catch {
      /* continue */
    }
  }
}
