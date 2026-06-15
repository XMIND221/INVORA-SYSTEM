import { STORAGE_BUCKETS } from '@/lib/constants';
import { getPublicUrl, uploadFile } from '@/supabase/storage';

/** Upload couverture studio → URL publique (storage existant, pas de RPC). */
export async function uploadStudioCover(
  organizerId: string,
  file: File,
): Promise<string | null> {
  const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(0, 80);
  const path = `${organizerId}/covers/${Date.now()}-${safeName}`;
  const { error } = await uploadFile(STORAGE_BUCKETS.media, path, file, { upsert: true });
  if (error) return null;
  return getPublicUrl(STORAGE_BUCKETS.media, path).data.publicUrl;
}
