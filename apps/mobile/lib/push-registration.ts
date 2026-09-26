import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { registerPushToken } from '@/services/notifications.service';
import { resolvePushTapRoute } from '@/lib/notification-types';

/**
 * Enregistrement push non bloquant.
 * Permission refusée / Expo Go / web → no-op silencieux.
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  try {
    // Import dynamique : l’app démarre même si le module natif est absent (Expo Go / web).
    const Notifications = await import('expo-notifications');
    const Device = await import('expo-device');

    if (!Device.isDevice) return null;

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return null;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'INVORA',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    const rawProjectId =
      Constants.easConfig?.projectId ??
      (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
    const projectId =
      rawProjectId &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        rawProjectId,
      )
        ? rawProjectId
        : undefined;

    const tokenResponse = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    const token = tokenResponse.data?.trim();
    if (!token) return null;

    await registerPushToken(token, Platform.OS);
    return token;
  } catch {
    return null;
  }
}

/** Tap notification → route inbox (claim / scan / wallet). */
export async function subscribePushTapNavigation(
  navigate: (href: string) => void,
): Promise<() => void> {
  if (Platform.OS === 'web') return () => undefined;

  try {
    const Notifications = await import('expo-notifications');
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as Record<string, unknown> | undefined;
      navigate(resolvePushTapRoute(data));
    });

    const last = await Notifications.getLastNotificationResponseAsync();
    if (last) {
      const data = last.notification.request.content.data as Record<string, unknown> | undefined;
      navigate(resolvePushTapRoute(data));
    }

    return () => sub.remove();
  } catch {
    return () => undefined;
  }
}

