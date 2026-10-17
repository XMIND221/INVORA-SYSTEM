// Capture + partage d'une affiche Glass. Dépendances : react-native-view-shot, expo-sharing.
import type { RefObject } from 'react';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import DATA from '../cartes-glass.json';

// ref : ref du <View> parent qui contient <GlassPoster/> rendu hors écran
// (ex. <View ref={ref} style={{ position: 'absolute', left: -10000 }} collapsable={false}>).
export async function sharePoster(ref: RefObject<any>, format: 'story' | 'post' | 'lien') {
  const [w, h] = (DATA.formats as any)[format];
  const uri = await captureRef(ref, { format: 'png', quality: 1, width: w, height: h, result: 'tmpfile' });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Partager l’affiche' });
  }
  return uri;
}
