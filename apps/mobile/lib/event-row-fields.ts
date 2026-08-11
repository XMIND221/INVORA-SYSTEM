/** Lit un champ événement quel que soit le casing JSON (RPC / REST). */
export function readEventField(
  row: Record<string, unknown> | null | undefined,
  ...keys: string[]
): string | null {
  if (!row) return null;
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

export function readEventCoverUrl(row: Record<string, unknown> | null | undefined): string | null {
  return readEventField(row, 'cover_url', 'coverUrl');
}

export function readEventCategorySlug(row: Record<string, unknown> | null | undefined): string | null {
  return readEventField(row, 'creative_category', 'creativeCategory', 'categorySlug');
}

export function readEventLocationAddress(row: Record<string, unknown> | null | undefined): string | null {
  return readEventField(row, 'location_address', 'locationAddress');
}

export function readEventLocationLat(row: Record<string, unknown> | null | undefined): number | null {
  if (!row) return null;
  for (const key of ['location_lat', 'locationLat']) {
    const v = row[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

export function readEventLocationLng(row: Record<string, unknown> | null | undefined): number | null {
  if (!row) return null;
  for (const key of ['location_lng', 'locationLng']) {
    const v = row[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

export function readEventClaimSecretCode(row: Record<string, unknown> | null | undefined): string | null {
  return readEventField(row, 'claim_secret_code', 'claimSecretCode');
}
