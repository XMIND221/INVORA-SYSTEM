import { Image, NativeModules, Platform, type ImageSourcePropType } from 'react-native';

type AssetModule = number | string | { uri?: string; default?: string };

type PackagerAsset = {
  httpServerLocation?: string;
  name?: string;
  type?: string;
  scales?: number[];
  hash?: string;
};

type ExpoAssetLike = {
  localUri?: string | null;
  uri?: string;
};

function metroOrigin(): string {
  try {
    const scriptURL =
      (NativeModules as { SourceCode?: { scriptURL?: string } }).SourceCode?.scriptURL ?? '';
    const match = String(scriptURL).match(/^(https?:\/\/[^/?#]+)/i);
    if (match?.[1]) return match[1];
  } catch {
    // ignore
  }
  return '';
}

function expoAssetRuntimeReady(): boolean {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const core = require('expo-modules-core') as {
      requireOptionalNativeModule?: (name: string) => unknown;
    };
    return Boolean(core.requireOptionalNativeModule?.('ExpoAsset'));
  } catch {
    return false;
  }
}

function tryExpoAssetFromModule(mod: unknown): ExpoAssetLike | null {
  try {
    // Lazy : un import top-level de expo-asset plante Expo Go (« runtime not ready »).
    if (!expoAssetRuntimeReady()) return null;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const modAsset = require('expo-asset') as {
      Asset?: { fromModule?: (m: unknown) => ExpoAssetLike };
    };
    return modAsset.Asset?.fromModule?.(mod) ?? null;
  } catch {
    return null;
  }
}

/** URI relative Metro (`/assets/...`) → http packager, sinon URI déjà absolue. */
export function toAbsolutePackUri(uri: string): string {
  const raw = uri.trim();
  if (!raw) return '';
  if (/^(https?:|file:|content:|data:|blob:|ph:|assets-library:)/i.test(raw)) return raw;
  if (raw.startsWith('/') || raw.startsWith('assets/')) {
    const origin = metroOrigin();
    if (origin) {
      const path = raw.startsWith('/') ? raw : `/${raw}`;
      return `${origin}${path}`;
    }
  }
  return raw;
}

function httpOrFileUri(uri: string | null | undefined): string | null {
  if (!uri?.trim()) return null;
  const abs = toAbsolutePackUri(uri);
  if (/^(https?:|file:|content:|data:|blob:|ph:|assets-library:)/i.test(abs)) return abs;
  return null;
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

function resolveRnAssetUri(assetId: number): string | null {
  const resolve = (Image as { resolveAssetSource?: (m: number) => { uri?: string } | null })
    .resolveAssetSource;
  if (typeof resolve !== 'function') return null;
  try {
    return httpOrFileUri(resolve(assetId)?.uri);
  } catch {
    return null;
  }
}

/**
 * URI sync pour assets Metro — natif + web.
 * N’accepte que des URI chargeables ; sinon `asset-module:<id>` pour Image source={n}.
 */
export function resolveMotherCardAssetUri(asset: AssetModule): string {
  if (typeof asset === 'string') {
    if (asset.startsWith('asset-module:')) return asset;
    return httpOrFileUri(asset) ?? '';
  }
  if (asset && typeof asset === 'object') {
    if (typeof asset.uri === 'string') {
      const abs = httpOrFileUri(asset.uri);
      if (abs) return abs;
    }
    if (typeof asset.default === 'string') {
      const abs = httpOrFileUri(asset.default);
      if (abs) return abs;
    }
  }

  if (typeof asset !== 'number' || !Number.isFinite(asset)) return '';

  const fromRn = resolveRnAssetUri(asset);
  if (fromRn) return fromRn;

  const fromExpo = tryExpoAssetFromModule(asset);
  const local = httpOrFileUri(fromExpo?.localUri);
  if (local) return local;
  const remote = httpOrFileUri(fromExpo?.uri);
  if (remote) return remote;

  const fromRegistry = httpOrFileUri(uriFromAssetRegistry(asset));
  if (fromRegistry) return fromRegistry;

  return `asset-module:${asset}`;
}

/**
 * Source Image immédiatement affichable (Expo Go).
 * `require(jpg)` peut être un number Metro ou `{ uri, width, height }` (SDK 57).
 */
export function syncPackImageSource(mod: unknown): ImageSourcePropType | null {
  if (mod == null) return null;

  if (typeof mod === 'string') {
    return motherCardImageSource(mod) ?? null;
  }

  if (typeof mod === 'number' && Number.isFinite(mod)) {
    const fromRn = resolveRnAssetUri(mod);
    if (fromRn) return { uri: fromRn };
    const fromExpo = tryExpoAssetFromModule(mod);
    const local = httpOrFileUri(fromExpo?.localUri);
    if (local) return { uri: local };
    const remote = httpOrFileUri(fromExpo?.uri);
    if (remote) return { uri: remote };
    const fromRegistry = httpOrFileUri(uriFromAssetRegistry(mod));
    if (fromRegistry) return { uri: fromRegistry };
    return mod;
  }

  if (mod && typeof mod === 'object' && typeof (mod as { uri?: string }).uri === 'string') {
    const abs = httpOrFileUri((mod as { uri: string }).uri);
    if (abs) return { uri: abs };
    const fromExpo = tryExpoAssetFromModule(mod);
    const local = httpOrFileUri(fromExpo?.localUri);
    if (local) return { uri: local };
    const remote = httpOrFileUri(fromExpo?.uri);
    if (remote) return { uri: remote };
    return mod as ImageSourcePropType;
  }
  return null;
}

/** Source Image RN — gère URI http/file et modules Metro (`asset-module:N`). */
export function motherCardImageSource(imageUri: string | null | undefined): ImageSourcePropType | undefined {
  const raw = imageUri?.trim();
  if (!raw) return undefined;

  const tagged = /^asset-module:(\d+)$/.exec(raw);
  if (tagged) return Number(tagged[1]);

  if (/^\d+$/.test(raw)) return Number(raw);

  const abs = httpOrFileUri(raw);
  if (abs) return { uri: abs };
  return undefined;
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
 */
export function packMotherCardImageSource(
  assetModule: number | null | undefined,
  imageUri: string | null | undefined,
): ImageSourcePropType | undefined {
  if (isUserPickedMotherCardCover(imageUri)) {
    return motherCardImageSource(imageUri);
  }
  if (assetModule != null) {
    return syncPackImageSource(assetModule) ?? assetModule;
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
