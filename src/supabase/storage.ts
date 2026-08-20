import { STORAGE_BUCKETS } from '@/lib/constants';
import { supabase } from './client';

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export async function uploadFile(
  bucket: StorageBucket,
  path: string,
  file: File,
  options?: { upsert?: boolean },
) {
  return supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: options?.upsert ?? false,
  });
}

export function getPublicUrl(bucket: StorageBucket, path: string) {
  return supabase.storage.from(bucket).getPublicUrl(path);
}

/** Bucket privé (ex: justificatifs professionnels) — URL signée temporaire. */
export async function getSignedUrl(bucket: StorageBucket, path: string, expiresInSeconds = 300) {
  return supabase.storage.from(bucket).createSignedUrl(path, expiresInSeconds);
}

export async function removeFiles(bucket: StorageBucket, paths: string[]) {
  return supabase.storage.from(bucket).remove(paths);
}
