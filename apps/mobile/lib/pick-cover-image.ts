import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

/** Normalise les URI renvoyées par le picker (Android content://, chemins relatifs, blob web). */
export function normalizePickerUri(uri: string): string {
  const value = uri.trim();
  if (!value) return value;
  if (
    value.startsWith('blob:') ||
    value.startsWith('file://') ||
    value.startsWith('content://') ||
    value.startsWith('ph://') ||
    value.startsWith('http://') ||
    value.startsWith('https://')
  ) {
    return value;
  }
  if (value.startsWith('/')) return `file://${value}`;
  return value;
}

/** Copie la photo dans le cache app pour un affichage fiable (content:// Android). */
async function persistPickedUri(uri: string): Promise<string> {
  const normalized = normalizePickerUri(uri);
  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('blob:')
  ) {
    return normalized;
  }

  try {
    const ext = normalized.split('.').pop()?.split('?')[0]?.toLowerCase() ?? 'jpg';
    const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(ext) ? ext : 'jpg';
    const dest = `${FileSystem.cacheDirectory}invora-cover-${Date.now()}.${safeExt}`;
    await FileSystem.copyAsync({ from: normalized, to: dest });
    return dest;
  } catch {
    return normalized;
  }
}

export async function pickCoverImageFromDevice(
  source: 'library' | 'camera',
): Promise<string | null> {
  if (source === 'camera') {
    const cam = await ImagePicker.requestCameraPermissionsAsync();
    if (!cam.granted) {
      Alert.alert('Caméra', 'Autorisez la caméra pour prendre une photo.');
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.85,
      allowsEditing: false,
    });
    if (result.canceled || !result.assets[0]?.uri) return null;
    return persistPickedUri(result.assets[0].uri);
  }

  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Galerie', 'Autorisez l\'accès à vos photos.');
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    allowsEditing: false,
  });
  if (result.canceled || !result.assets[0]?.uri) return null;
  return persistPickedUri(result.assets[0].uri);
}
