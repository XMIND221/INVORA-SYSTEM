export function normalizeClaimRef(ref: string): string {
  const trimmed = ref.trim();
  if (!trimmed) return '';
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

/** Extrait le slug/UUID depuis une URL de claim, un deep link, ou un slug collé. */
export function claimRefFromClaimUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';

  const deep = trimmed.match(/^[a-z][a-z0-9+.-]*:\/\/i\/(.+)$/i);
  if (deep?.[1]) return normalizeClaimRef(deep[1]);

  const web = trimmed.match(/\/i\/([^?#]+)/i);
  if (web?.[1]) return normalizeClaimRef(web[1]);

  const query = trimmed.match(/[?&](?:ref|r|event|slug)=([^&#]+)/i);
  if (query?.[1]) return normalizeClaimRef(query[1]);

  return normalizeClaimRef(trimmed);
}
