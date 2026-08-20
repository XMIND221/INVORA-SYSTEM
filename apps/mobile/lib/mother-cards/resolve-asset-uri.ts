import { Asset } from 'expo-asset';
import { Image, Platform, type ImageSourcePropType } from 'react-native';

type AssetModule = number | string | { uri?: string; default?: string };

type PackagerAsset = {
  httpServerLocation?: string;
  name?: string;
  type?: string;
  scales?: number[];
  hash?: string;
};

function isLoadableUri(uri: string): boolean {
  const raw = uri.trim();
  if (!raw) return false;
  if (/^asset-module:\d+$/i.test(raw)) return true;
  // Chemins Metro relatifs (`/assets/...`) → Image { uri } noir sur device
  if (/^(https?:|file:|content:|data:|blob:|ph:|assets-library:)/i.test(raw)) return true;
  return false;
}

function uriFromAssetRegistry(assetId: number): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getAssetByID } = require('@react-native/assets-registry/registry') as {
      getAssetByID: (id: number) => PackagerAsset | undefined;
    };
    const meta = getAssetByID(assetId);
    if (!meta?.httpServerLocation || !meta.name || !meta.type) return '';

    const scale = meta.scales?.[meta.scales.length - 1] ?? 1;
    const suffix = scale === 1 ? '' : `@${scale}x`;
    const path = `${meta.httpServerLocation}/${meta.name}${suffix}.${meta.type}`
      .replace(/\\/g, '/')
      .replace(/\.\.\//g, '_');
    if (meta.hash) {
      return `${path}?platform=${Platform.OS}&hash=${meta.hash}`;
    }
    return path;
  } catch {
    return '';
  }
}

/**
 * URI sync pour assets Metro — natif + web.
 * N’accepte que des URI chargeables ; sinon `asset-module:<id>` pour Image source={n}.
 */
export function resolveMotherCardAssetUri(asset: AssetModule): string {
  if (typeof asset === 'string') {
    if (asset.startsWith('asset-module:')) return asset;
    return isLoadableUri(asset) ? asset : '';
  }
  if (asset && typeof asset === 'object') {
    if (typeof asset.uri === 'string' && isLoadableUri(asset.uri)) return asset.uri;
    if (typeof asset.default === 'string' && isLoadableUri(asset.default)) return asset.default;
  }

  if (typeof asset !== 'number' || !Number.isFinite(asset)) return '';

  try {
    const fromExpo = Asset.fromModule(asset);
    if (fromExpo.localUri && isLoadableUri(fromExpo.localUri)) return fromExpo.localUri;
    if (fromExpo.uri && isLoadableUri(fromExpo.uri)) return fromExpo.uri;
  } catch {
    // ignore
  }

  const resolve = (Image as { resolveAssetSource?: (m: number) => { uri?: string } | null })
    .resolveAssetSource;
  if (typeof resolve === 'function') {
    const resolved = resolve(asset);
    if (resolved?.uri && isLoadableUri(resolved.uri)) return resolved.uri;
  }

  // Registry souvent relatif (`/assets/...`) — inutilisable en { uri } sur device
  const fromRegistry = uriFromAssetRegistry(asset);
  if (fromRegistry && isLoadableUri(fromRegistry)) return fromRegistry;

  return `asset-module:${asset}`;
}

/** Source Image RN — gère URI http/file et modules Metro (`asset-module:N`). */
export function motherCardImageSource(imageUri: string | null | undefined): ImageSourcePropType | undefined {
  const raw = imageUri?.trim();
  if (!raw) return undefined;

  const tagged = /^asset-module:(\d+)$/.exec(raw);
  if (tagged) return Number(tagged[1]);

  if (/^\d+$/.test(raw)) return Number(raw);

  // URI relative Metro → ne pas wrapper en { uri } (écran noir)
  if (!isLoadableUri(raw)) return undefined;

  return { uri: raw };
}

/**
 * Photo utilisateur (galerie / caméra) — pas un asset pack ni Unsplash catalogue.
 */
export function isUserPickedMotherCardCover(imageUri: string | null | undefined): boolean {
  const raw = imageUri?.trim();
  if (!raw) return false;
  if (/^asset-module:\d+$/i.test(raw)) return false;
  if (/^\d+$/.test(raw)) return false;
  if (raw.includes('mother-cards')) return false;
  if (raw.includes('images.unsplash.com')) return false;
  return (
    /^(file:|content:|ph:|assets-library:|data:|blob:)/i.test(raw) ||
    raw.includes('ImagePicker') ||
    raw.includes('/Caches/') ||
    raw.includes('/cache/')
  );
}

/**
 * Source image pack : photo user si présente, sinon asset ZIP (`assetModule`), sinon URI.
 * Ordre : URI Expo chargeable → module Metro (number) → URI string.
 */
export function packMotherCardImageSource(
  assetModule: number | null | undefined,
  imageUri: string | null | undefined,
): ImageSourcePropType | undefined {
  if (isUserPickedMotherCardCover(imageUri)) {
    return motherCardImageSource(imageUri);
  }
  if (assetModule != null) {
    try {
      const fromExpo = Asset.fromModule(assetModule);
      if (fromExpo.localUri && isLoadableUri(fromExpo.localUri)) {
        return { uri: fromExpo.localUri };
      }
      if (fromExpo.uri && isLoadableUri(fromExpo.uri)) {
        return { uri: fromExpo.uri };
      }
    } catch {
      // ignore
    }
    // Module Metro bundlé — couverture ZIP d’origine
    return assetModule;
  }
  return motherCardImageSource(imageUri);
}

/** Vignette liste : JPG ZIP brut (pas la carte composée). */
export function zipCoverThumbSource(
  assetModule: number | null | undefined,
  fallbackUri?: string | null,
): ImageSourcePropType | undefined {
  if (assetModule != null) {
    return packMotherCardImageSource(assetModule, null) ?? assetModule;
  }
  return motherCardImageSource(fallbackUri);
}

/** URI stable pour cover draft depuis un pack officiel. */
export function packMotherCardCoverUri(assetModule: number | null | undefined): string {
  if (assetModule == null) return '';
  return resolveMotherCardAssetUri(assetModule);
}
