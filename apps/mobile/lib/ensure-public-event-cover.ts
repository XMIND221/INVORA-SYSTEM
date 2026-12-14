import { uploadEventCover } from '@/services/cover-upload.service';

type ExpoAssetLike = {
  localUri?: string | null;
  uri?: string;
  downloadAsync: () => Promise<void>;
};

function assetFromModule(moduleId: number): ExpoAssetLike {
  // Lazy: a top-level expo-asset import crashes Expo Go ("runtime not ready").
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const core = require('expo-modules-core') as {
    requireOptionalNativeModule?: (name: string) => unknown;
  };
  if (!core.requireOptionalNativeModule?.('ExpoAsset')) {
    throw new Error('ExpoAsset not ready');
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Asset } = require('expo-asset') as {
    Asset: { fromModule: (m: number) => ExpoAssetLike };
  };
  return Asset.fromModule(moduleId);
}

function fileSystemLegacy(): {
  cacheDirectory: string | null;
  downloadAsync: (
    uri: string,
    dest: string,
  ) => Promise<{ uri?: string; status?: number }>;
} {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-file-system/legacy') as {
    cacheDirectory: string | null;
    downloadAsync: (
      uri: string,
      dest: string,
    ) => Promise<{ uri?: string; status?: number }>;
  };
}

/** Couverture déjà publique (HTTPS distant) — pas besoin d’upload. */
export function isPublicCoverUrl(uri: string | null | undefined): boolean {
  const v = uri?.trim() ?? '';
  if (!v.startsWith('https://')) return false;
  if (/localhost|127\.0\.0\.1/i.test(v)) return false;
  // Bundler Expo / Metro local
  if (/:\d{4,5}\//.test(v) && !v.includes('/storage/v1/object/')) return false;
  return true;
}

/** True si l’URI doit être uploadée vers event-media avant publication. */
export function coverNeedsUpload(uri: string | null | undefined): boolean {
  const v = uri?.trim() ?? '';
  if (!v) return false;
  if (isPublicCoverUrl(v)) return false;
  if (/^(file:|content:|ph:|blob:|assets-library:|data:)/i.test(v)) return true;
  if (/^asset-module:\d+$/i.test(v)) return true;
  if (/^\d+$/.test(v)) return true;
  if (v.startsWith('http://')) return true;
  return true;
}

/** Matérialise une URI pack / locale en fichier uploadable. */
export async function materializeCoverLocalUri(uri: string): Promise<string> {
  const raw = uri.trim();
  const tagged = /^asset-module:(\d+)$/i.exec(raw);
  const moduleId = tagged ? Number(tagged[1]) : /^\d+$/.test(raw) ? Number(raw) : null;

  if (moduleId != null && Number.isFinite(moduleId)) {
    const asset = assetFromModule(moduleId);
    await asset.downloadAsync();
    const local = asset.localUri?.trim() || asset.uri?.trim() || '';
    if (!local) throw new Error('Visuel pack Mother Card indisponible.');
    if (local.startsWith('file://') || local.startsWith('content://')) return local;
    if (local.startsWith('http://') || local.startsWith('https://')) {
      const FileSystem = fileSystemLegacy();
      if (!FileSystem.cacheDirectory) throw new Error('Cache indisponible pour la couverture.');
      const dest = `${FileSystem.cacheDirectory}invora-cover-${Date.now()}.jpg`;
      const { uri: downloaded, status } = await FileSystem.downloadAsync(local, dest);
      if (status == null || status < 200 || status >= 300 || !downloaded) {
        throw new Error('Téléchargement couverture pack impossible.');
      }
      return downloaded;
    }
    return local;
  }

  if (/^(file:|content:|ph:|blob:|assets-library:)/i.test(raw)) return raw;

  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    const FileSystem = fileSystemLegacy();
    if (!FileSystem.cacheDirectory) throw new Error('Cache indisponible pour la couverture.');
    const ext = raw.toLowerCase().includes('.png') ? 'png' : 'jpg';
    const dest = `${FileSystem.cacheDirectory}invora-cover-${Date.now()}.${ext}`;
    const { uri: downloaded, status } = await FileSystem.downloadAsync(raw, dest);
    if (status == null || status < 200 || status >= 300 || !downloaded) {
      throw new Error('Téléchargement couverture impossible.');
    }
    return downloaded;
  }

  throw new Error('Format de couverture non supporté pour la publication.');
}

/**
 * Garantit une URL HTTPS publique dans `events.cover_url`.
 * Upload pack / fichier local ; conserve les HTTPS déjà publics.
 */
export async function ensurePublicEventCoverUrl(
  organizerId: string,
  ...candidates: (string | null | undefined)[]
): Promise<string | undefined> {
  const first = candidates.map((c) => c?.trim()).find((c) => Boolean(c));
  if (!first) return undefined;

  if (isPublicCoverUrl(first)) return first;

  if (!coverNeedsUpload(first)) return first;

  const local = await materializeCoverLocalUri(first);
  return uploadEventCover(organizerId, local);
}
