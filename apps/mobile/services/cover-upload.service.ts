import { useEffect, useState } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import { supabase } from '@/lib/supabase';

export const EVENT_MEDIA_BUCKET = 'event-media';

export function isEventMediaStoragePath(value: string): boolean {
  const v = value.trim();
  if (!v || v.includes('://')) return false;
  return v.includes('/covers/') || /^[0-9a-f-]{36}\//i.test(v);
}

export function eventMediaPublicUrl(storagePath: string): string {
  const path = storagePath.replace(/^\/+/, '');
  const { data } = supabase.storage.from(EVENT_MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

function extractEventMediaPath(url: string): string | null {
  const markers = [
    `/storage/v1/object/public/${EVENT_MEDIA_BUCKET}/`,
    `/storage/v1/object/sign/${EVENT_MEDIA_BUCKET}/`,
    `/storage/v1/object/authenticated/${EVENT_MEDIA_BUCKET}/`,
  ];

  for (const marker of markers) {
    const idx = url.indexOf(marker);
    if (idx < 0) continue;
    const tail = url.slice(idx + marker.length).split('?')[0] ?? '';
    if (tail) return decodeURIComponent(tail);
  }

  return null;
}

/** URL affichable dans <Image> — signed URL si bucket protégé, sinon URL publique. */
export async function resolveCoverDisplayUri(stored: string | null | undefined): Promise<string | null> {
  if (!stored?.trim()) return null;

  const value = stored.trim();
  if (
    value.startsWith('file://') ||
    value.startsWith('content://') ||
    value.startsWith('ph://') ||
    value.startsWith('blob:')
  ) {
    return value;
  }

  let remote = value;
  if (isEventMediaStoragePath(value)) {
    remote = eventMediaPublicUrl(value);
  }

  const storagePath = extractEventMediaPath(remote);
  if (!storagePath) return remote;

  const { data, error } = await supabase.storage
    .from(EVENT_MEDIA_BUCKET)
    .createSignedUrl(storagePath, 60 * 60);

  if (!error && data?.signedUrl) return data.signedUrl;
  return remote;
}

export function useCoverDisplayUri(coverUri: string | null | undefined): string | null {
  const [displayUri, setDisplayUri] = useState<string | null>(coverUri ?? null);

  useEffect(() => {
    let cancelled = false;

    if (!coverUri?.trim()) {
      setDisplayUri(null);
      return;
    }

    setDisplayUri(coverUri);

    void resolveCoverDisplayUri(coverUri).then((resolved) => {
      if (!cancelled && resolved) setDisplayUri(resolved);
    });

    return () => {
      cancelled = true;
    };
  }, [coverUri]);

  return displayUri;
}

export async function uploadEventMedia(
  organizerId: string,
  localUri: string,
  kind: 'covers' | 'gallery' | 'logos' = 'covers',
): Promise<string> {
  const ext = localUri.split('.').pop()?.toLowerCase()?.split('?')[0] || 'jpg';
  const path = `${organizerId}/${kind}/${Date.now()}.${ext}`;
  const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const raw = globalThis.atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    bytes[i] = raw.charCodeAt(i);
  }

  const { error } = await supabase.storage.from(EVENT_MEDIA_BUCKET).upload(path, bytes, {
    upsert: true,
    contentType,
  });

  if (error) throw error;

  return eventMediaPublicUrl(path);
}

export async function uploadEventCover(organizerId: string, localUri: string): Promise<string> {
  return uploadEventMedia(organizerId, localUri, 'covers');
}

export async function uploadEstablishmentLogo(organizerId: string, localUri: string): Promise<string> {
  return uploadEventMedia(organizerId, localUri, 'logos');
}
