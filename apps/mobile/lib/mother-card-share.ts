import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Alert, Platform, Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import type { RefObject } from 'react';
import type { View } from 'react-native';
import { isShareableLocalFile, normalizeShareableFileUri } from '@/lib/share-file-uri';
import {
  extractUrlsFromMessage,
  formatMessageForWhatsApp,
  openWhatsAppWithMessage,
  whatsAppLinkConfigWarning,
} from '@/lib/whatsapp-share';

export type MotherCardShareChannel =
  | 'native'
  | 'whatsapp'
  | 'email'
  | 'facebook'
  | 'instagram'
  | 'snapchat';

export type MotherCardShareInput = {
  imageUri: string;
  message: string;
  title?: string;
  channel?: MotherCardShareChannel;
};

export async function ensureLocalImageUri(uri: string): Promise<string> {
  const trimmed = uri.trim();
  if (!trimmed) throw new Error('Image Mother Card indisponible.');

  if (isShareableLocalFile(trimmed)) {
    return normalizeShareableFileUri(trimmed);
  }

  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    const normalized = normalizeShareableFileUri(trimmed);
    if (isShareableLocalFile(normalized)) return normalized;
    throw new Error('Image Mother Card invalide.');
  }

  const ext = trimmed.toLowerCase().includes('.png') ? 'png' : 'jpg';
  const dest = `${FileSystem.cacheDirectory ?? ''}invora-mother-card-${Date.now()}.${ext}`;
  if (!FileSystem.cacheDirectory) {
    throw new Error('Stockage temporaire indisponible.');
  }

  const { uri: downloadedUri, status } = await FileSystem.downloadAsync(trimmed, dest);
  if (status < 200 || status >= 300 || !downloadedUri) {
    throw new Error('Téléchargement Mother Card impossible — vérifiez la couverture.');
  }

  const local = normalizeShareableFileUri(downloadedUri);
  if (!isShareableLocalFile(local)) {
    throw new Error('Mother Card téléchargée mais fichier illisible.');
  }
  return local;
}

export async function captureViewToImage(viewRef: RefObject<React.ComponentRef<typeof View> | null>): Promise<string> {
  if (!viewRef.current) throw new Error('Capture Mother Card indisponible.');
  const uri = await captureRef(viewRef, { format: 'png', quality: 1, result: 'tmpfile' });
  const local = normalizeShareableFileUri(uri);
  if (!isShareableLocalFile(local)) {
    throw new Error('Capture Mother Card échouée.');
  }
  return local;
}

async function shareImageWithCaption(localUri: string, title: string, message: string): Promise<boolean> {
  const payload =
    Platform.OS === 'ios'
      ? { url: localUri, message }
      : { title, message, url: localUri };

  const result = await Share.share(payload);
  return result.action === Share.sharedAction;
}

async function shareImageViaSheet(localUri: string, title: string, message: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Partage système indisponible sur cet appareil.');
  }

  await Clipboard.setStringAsync(message);
  const mimeType = localUri.endsWith('.png') ? 'image/png' : 'image/jpeg';
  await Sharing.shareAsync(localUri, {
    mimeType,
    dialogTitle: title,
    UTI: mimeType === 'image/png' ? 'public.png' : 'public.jpeg',
  });

  Alert.alert(
    'Mother Card',
    'Image partagée. Le message (code + lien) est copié — collez-le ensuite dans WhatsApp.',
  );
}

/**
 * WhatsApp INVITER — Mother Card d'abord, puis message court.
 * 1. Partage de l'image (WhatsApp)
 * 2. Ouverture WhatsApp avec le texte prérempli
 */
async function shareToWhatsAppCardFirst(
  localUri: string,
  title: string,
  message: string,
): Promise<void> {
  const formatted = formatMessageForWhatsApp(message);
  const urls = extractUrlsFromMessage(formatted);
  const configWarning = urls.map(whatsAppLinkConfigWarning).find(Boolean) ?? null;

  if (configWarning) {
    await new Promise<void>((resolve) => {
      Alert.alert('Lien invité', configWarning, [{ text: 'OK', onPress: () => resolve() }]);
    });
    return;
  }

  if (await Sharing.isAvailableAsync()) {
    const mimeType = localUri.endsWith('.png') ? 'image/png' : 'image/jpeg';
    await Sharing.shareAsync(localUri, {
      mimeType,
      dialogTitle: `${title} — 1/2 Mother Card`,
      UTI: mimeType === 'image/png' ? 'public.png' : 'public.jpeg',
    });
  }

  await Clipboard.setStringAsync(formatted);

  const opened = await openWhatsAppWithMessage(formatted);
  if (!opened) {
    throw new Error('WhatsApp n\'est pas installé sur cet appareil.');
  }
}

/** Partage natif — Mother Card + message d'accompagnement. */
export async function shareMotherCardInvitation(input: MotherCardShareInput): Promise<void> {
  const localUri = await ensureLocalImageUri(input.imageUri);
  const title = input.title ?? 'Mother Card INVORA';
  const message = formatMessageForWhatsApp(input.message.trim());
  const channel = input.channel ?? 'native';

  if (channel === 'whatsapp' && Platform.OS !== 'web') {
    await shareToWhatsAppCardFirst(localUri, title, message);
    return;
  }

  if (Platform.OS === 'web') {
    await Clipboard.setStringAsync(message);
    if (channel === 'whatsapp') {
      const opened = await openWhatsAppWithMessage(message);
      if (!opened) throw new Error('WhatsApp ne s’ouvre pas dans ce navigateur.');
      return;
    }
    await Promise.race([
      Share.share({
        title,
        message,
        url: localUri.startsWith('http') ? localUri : undefined,
      }),
      new Promise<void>((resolve) => setTimeout(resolve, 1500)),
    ]);
    return;
  }

  try {
    const shared = await shareImageWithCaption(localUri, title, message);
    if (shared) return;
  } catch {
    /* feuille fermée */
  }

  await shareImageViaSheet(localUri, title, message);
}

export async function downloadMotherCardImage(imageUri: string): Promise<void> {
  const localUri = await ensureLocalImageUri(imageUri);
  const mimeType = localUri.endsWith('.png') ? 'image/png' : 'image/jpeg';

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(localUri, {
      mimeType,
      dialogTitle: 'Télécharger Mother Card',
      UTI: mimeType === 'image/png' ? 'public.png' : 'public.jpeg',
    });
    return;
  }

  await Share.share({ url: localUri, message: 'Mother Card INVORA' });
}
