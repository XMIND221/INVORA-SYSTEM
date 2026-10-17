import type { RefObject } from 'react';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import DATA from '@/lib/glass/cartes-glass.json';

export async function sharePoster(
  ref: RefObject<unknown>,
  format: 'story' | 'post' | 'lien',
) {
  const [w, h] = (DATA.formats as Record<string, [number, number]>)[format];
  const uri = await captureRef(ref, {
    format: 'png',
    quality: 1,
    width: w,
    height: h,
    result: 'tmpfile',
  });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Partager l’affiche' });
  }
  return uri;
}
