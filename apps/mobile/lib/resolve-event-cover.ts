import { eventMediaPublicUrl, isEventMediaStoragePath } from '@/services/cover-upload.service';

function normalizeCoverCandidate(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('file://') ||
    value.startsWith('content://') ||
    value.startsWith('ph://') ||
    value.startsWith('blob:')
  ) {
    return value;
  }

  if (isEventMediaStoragePath(value)) {
    return eventMediaPublicUrl(value.replace(/^\/+/, ''));
  }

  return value;
}

/** Choisit la première URI de couverture utilisable (URL distante, locale ou chemin storage). */
export function resolveEventCoverUri(...candidates: (string | null | undefined)[]): string | null {
  for (const raw of candidates) {
    if (!raw?.trim()) continue;
    const normalized = normalizeCoverCandidate(raw);
    if (normalized) return normalized;
  }
  return null;
}
