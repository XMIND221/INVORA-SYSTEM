/**
 * Cache URI images — évite double prefetch réseau.
 */
const prefetched = new Set<string>();
const inflight = new Map<string, Promise<boolean>>();

export function isCoverPrefetched(uri: string): boolean {
  return prefetched.has(uri);
}

export async function prefetchCoverUri(uri: string | null | undefined): Promise<boolean> {
  const clean = uri?.trim();
  if (!clean || (!clean.startsWith('http') && !clean.startsWith('file'))) return false;
  if (prefetched.has(clean)) return true;

  const existing = inflight.get(clean);
  if (existing) return existing;

  const job = (async () => {
    try {
      const { Image } = await import('expo-image');
      await Image.prefetch(clean);
      prefetched.add(clean);
      return true;
    } catch {
      return false;
    } finally {
      inflight.delete(clean);
    }
  })();

  inflight.set(clean, job);
  return job;
}

export function prefetchCoverUris(uris: Array<string | null | undefined>): void {
  for (const uri of uris) {
    void prefetchCoverUri(uri);
  }
}
