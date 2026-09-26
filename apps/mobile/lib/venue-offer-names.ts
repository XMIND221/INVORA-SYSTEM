/** Anti-doublon de nom d’offre (insensible à la casse et aux espaces). */
export function normalizeOfferName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function isDuplicateOfferName(
  existing: ReadonlyArray<{ id: string; name: string }>,
  name: string,
  excludeId?: string,
): boolean {
  const key = normalizeOfferName(name);
  if (!key) return false;
  return existing.some(
    (row) => row.id !== excludeId && normalizeOfferName(row.name) === key,
  );
}
