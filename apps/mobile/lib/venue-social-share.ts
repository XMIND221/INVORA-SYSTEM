import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';
import { isShareableLocalFile, normalizeShareableFileUri } from './share-file-uri';
import { openWhatsAppWithMessage } from './whatsapp-share';
import type { VenueSocialNetworkId } from './venue-social-constellations';

async function copyAsPng(localUri: string): Promise<string> {
  const dest = `${FileSystem.cacheDirectory}invora-carte-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;
  await FileSystem.copyAsync({ from: localUri, to: dest });
  return dest;
}

async function savePngToGallery(localUri: string): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  // expo-media-library n'a pas d'implementation web : charge apres le garde de plateforme,
  // sinon l'import casse tout le bundle web au chargement du module.
  const MediaLibrary = require('expo-media-library') as typeof import('expo-media-library');
  let perm = await MediaLibrary.requestPermissionsAsync(true);
  if (!perm.granted) {
    perm = await MediaLibrary.requestPermissionsAsync();
  }
  if (!perm.granted && Platform.OS === 'ios') return false;
  try {
    await MediaLibrary.saveToLibraryAsync(localUri);
    return true;
  } catch {
    return false;
  }
}

/** Enregistre le PNG dans la galerie, copie la légende, puis ouvre le partage natif. */
export async function shareVenueSocialCard(input: {
  imageUri: string;
  title: string;
  caption: string;
  networkId: VenueSocialNetworkId;
}): Promise<'shared' | 'saved' | 'dismissed' | 'unavailable'> {
  return shareVenueSocialCards({
    imageUris: [input.imageUri],
    title: input.title,
    caption: input.caption,
    networkId: input.networkId,
  });
}

/** Enregistre toutes les cartes, copie la légende, partage la première. */
export async function shareVenueSocialCards(input: {
  imageUris: string[];
  title: string;
  caption: string;
  networkId: VenueSocialNetworkId;
}): Promise<'shared' | 'saved' | 'dismissed' | 'unavailable'> {
  const uris = input.imageUris
    .map((u) => normalizeShareableFileUri(u))
    .filter((u) => isShareableLocalFile(u) || u.startsWith('http'));
  if (uris.length === 0) return 'unavailable';

  const pngUris: string[] = [];
  for (const localUri of uris) {
    let pngUri = localUri;
    if (isShareableLocalFile(localUri)) {
      try {
        pngUri = await copyAsPng(localUri);
      } catch {
        pngUri = localUri;
      }
    }
    pngUris.push(pngUri);
    await savePngToGallery(pngUri).catch(() => false);
  }
  const saved = pngUris.length > 0;

  const caption = input.caption.trim();
  await Clipboard.setStringAsync(caption).catch(() => undefined);

  const first = pngUris[0]!;
  if (Platform.OS === 'web') {
    await Share.share({ title: input.title, message: caption });
    return saved ? 'saved' : 'shared';
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(first, {
      mimeType: 'image/png',
      dialogTitle: `${input.title} — ${input.networkId}`,
      UTI: 'public.png',
    });
    if (input.networkId === 'whatsapp-status') {
      await openWhatsAppWithMessage(caption);
    }
    return saved ? 'saved' : 'shared';
  }

  try {
    const payload =
      Platform.OS === 'ios'
        ? { url: first, message: caption }
        : { title: input.title, message: caption, url: first };
    const result = await Share.share(payload);
    if (result.action === Share.sharedAction) return saved ? 'saved' : 'shared';
    return saved ? 'saved' : 'dismissed';
  } catch {
    return saved ? 'saved' : 'unavailable';
  }
}
