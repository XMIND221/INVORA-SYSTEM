import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { normalizePickerUri } from '@/lib/pick-cover-image';

async function persistPickedUris(uris: string[]): Promise<string[]> {
  const out: string[] = [];
  for (const uri of uris) {
    const normalized = normalizePickerUri(uri);
    out.push(normalized);
  }
  return out;
}

/** Sélection multiple depuis la galerie (profil établissement, vitrine, etc.). */
export async function pickGalleryImagesFromDevice(maxCount: number): Promise<string[]> {
  const limit = Math.max(1, maxCount);
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Galerie', "Autorisez l'accès à vos photos pour ajouter des images.");
    return [];
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    allowsMultipleSelection: true,
    selectionLimit: limit,
    allowsEditing: false,
  });

  if (result.canceled || !result.assets?.length) return [];
  const uris = result.assets.map((a) => a.uri).filter(Boolean);
  return persistPickedUris(uris.slice(0, limit));
}

/** Une photo via caméra (toujours unitaire). */
export async function pickGalleryImageFromCamera(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Caméra', 'Autorisez la caméra pour photographier votre établissement.');
    return null;
  }
  const result = await ImagePicker.launchCameraAsync({ quality: 0.85, allowsEditing: false });
  if (result.canceled || !result.assets[0]?.uri) return null;
  return normalizePickerUri(result.assets[0].uri);
}
