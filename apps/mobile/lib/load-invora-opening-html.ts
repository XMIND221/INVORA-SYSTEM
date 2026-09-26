/**
 * Charge le document officiel <invora-splash> depuis l’asset HTML Expo.
 * Ne jamais inliner ce fichier dans un module JS : le cold start plante.
 *
 * Native WebView must load the asset by URI. RN fetch() cannot read file://
 * on Android, and stuffing a large HTML string into source.html blanks the view.
 */
export type InvoraOpeningSource = {
  html: string;
  uri?: string;
};

export async function loadInvoraOpeningHtml(): Promise<string> {
  const source = await loadInvoraOpeningSource();
  return source.html;
}

export async function loadInvoraOpeningSource(): Promise<InvoraOpeningSource> {
  // Static require so Metro ships HTML as an asset, not a Hermes string literal.
  let mod: unknown;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('../assets/intro/opening.html') as unknown;
  } catch {
    return fetchFromMetroOrigin();
  }
  try {
    return await readBundledSource(mod);
  } catch {
    return fetchFromMetroOrigin();
  }
}

function metroOrigin(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { NativeModules } = require('react-native') as {
      NativeModules?: { SourceCode?: { scriptURL?: string } };
    };
    const scriptURL = NativeModules?.SourceCode?.scriptURL ?? '';
    const match = String(scriptURL).match(/^(https?:\/\/[^/?#]+)/i);
    return match?.[1] ?? '';
  } catch {
    return '';
  }
}

async function fetchFromMetroOrigin(): Promise<InvoraOpeningSource> {
  const origin = metroOrigin();
  if (!origin) return { html: '' };
  const uri = `${origin}/assets/intro/opening.html`;
  const html = (await fetchHtmlOptional(uri)) ?? '';
  return { html, uri: html ? uri : undefined };
}

function isHttpOrFileUri(uri: string): boolean {
  return /^(https?:|file:|content:|blob:)/i.test(uri);
}

async function fetchHtmlOptional(uri: string): Promise<string | undefined> {
  if (/^(file:|content:)/i.test(uri)) return undefined;
  try {
    const res = await fetch(uri);
    if (!res.ok) return undefined;
    const text = await res.text();
    return text.includes('<invora-splash') ? text : undefined;
  } catch {
    return undefined;
  }
}

async function readFileHtml(uri: string): Promise<string | undefined> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const FileSystem = require('expo-file-system') as {
      readAsStringAsync: (p: string) => Promise<string>;
    };
    const html = await FileSystem.readAsStringAsync(uri);
    return html.includes('<invora-splash') ? html : undefined;
  } catch {
    return undefined;
  }
}

async function resolveAssetUri(mod: unknown, current: string): Promise<string> {
  let uri = current;
  if (typeof mod === 'number') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { Image } = require('react-native') as {
        Image: { resolveAssetSource?: (m: number) => { uri?: string } | null };
      };
      uri = Image.resolveAssetSource?.(mod)?.uri || uri;
    } catch {
      // ignore
    }
  }
  if (!uri) {
    const origin = metroOrigin();
    if (origin) uri = `${origin}/assets/intro/opening.html`;
  }
  return uri;
}

async function readBundledSource(mod: unknown): Promise<InvoraOpeningSource> {
  if (typeof mod === 'string') {
    const trimmed = mod.trimStart();
    if (trimmed.startsWith('<')) return { html: mod };
    if (isHttpOrFileUri(mod) || mod.startsWith('/')) {
      const html = (await fetchHtmlOptional(mod)) ?? '';
      return { html, uri: isHttpOrFileUri(mod) ? mod : undefined };
    }
  }

  let uri =
    mod && typeof mod === 'object' && 'uri' in mod
      ? String((mod as { uri?: string }).uri ?? '')
      : '';

  uri = await resolveAssetUri(mod, uri);

  if (!uri) throw new Error('opening html uri missing');

  let html = (await fetchHtmlOptional(uri)) ?? '';
  if (!html && /^file:/i.test(uri)) {
    html = (await readFileHtml(uri)) ?? '';
  }

  return { html, uri: isHttpOrFileUri(uri) ? uri : undefined };
}
