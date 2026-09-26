/** Liens d’ouverture app depuis la vitrine web (purs). */

export function webInviterDisplayName(fromName?: string | null): string {
  const raw = (fromName ?? '').trim();
  if (!raw) return 'Un ami';
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' ')).trim() || 'Un ami';
  } catch {
    return raw;
  }
}

export function webInviteComeBanner(venueTitle: string, fromName?: string | null): string {
  return `${webInviterDisplayName(fromName)} t’invite à découvrir ${venueTitle}.`;
}

export function webInvoraAppVenueUrl(
  eventId: string,
  options?: { come?: boolean; fromName?: string | null },
): string {
  const q: string[] = [];
  if (options?.come) q.push('come=1');
  const from = options?.fromName?.trim();
  if (from) q.push(`from=${encodeURIComponent(from)}`);
  const qs = q.length ? `?${q.join('&')}` : '';
  return `invora://explorer/etablissement/${encodeURIComponent(eventId)}${qs}`;
}

export function webStoreUrls(): { ios: string; android: string } {
  const ios = String(import.meta.env.VITE_IOS_STORE_URL ?? '').trim();
  const android = String(import.meta.env.VITE_ANDROID_STORE_URL ?? '').trim();
  return { ios, android };
}
