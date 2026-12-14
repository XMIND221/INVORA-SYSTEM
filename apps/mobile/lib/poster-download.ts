import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import { downloadMotherCardImage } from './mother-card-share';

export type PosterDownloadResult = 'gallery' | 'file' | 'sheet';

function safeName(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return `${base || 'affiche-invora'}.png`;
}

/** Web : déclenche le téléchargement du PNG par un lien `download`. */
async function downloadOnWeb(uri: string, fileName: string): Promise<void> {
  const res = await fetch(uri);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Télécharge l’affiche : fichier PNG sur le web, galerie photo sur iOS / Android
 * (feuille de partage si la galerie est refusée).
 */
export async function downloadPosterImage(uri: string, name: string): Promise<PosterDownloadResult> {
  const fileName = safeName(name);
  if (Platform.OS === 'web') {
    await downloadOnWeb(uri, fileName);
    return 'file';
  }
  // expo-media-library n’a pas d’implémentation web : chargé après le garde de plateforme.
  const MediaLibrary = require('expo-media-library') as typeof import('expo-media-library');
  try {
    let perm = await MediaLibrary.requestPermissionsAsync(true);
    if (!perm.granted) perm = await MediaLibrary.requestPermissionsAsync();
    if (perm.granted) {
      const dest = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.copyAsync({ from: uri, to: dest });
      await MediaLibrary.saveToLibraryAsync(dest);
      return 'gallery';
    }
  } catch {
    /* repli sur la feuille de partage */
  }
  await downloadMotherCardImage(uri);
  return 'sheet';
}
