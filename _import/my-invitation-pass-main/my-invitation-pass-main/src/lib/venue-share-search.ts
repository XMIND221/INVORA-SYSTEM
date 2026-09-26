/** Query « Viens avec moi » — TanStack parse parfois `come=1` en boolean, ce qui déclenche un 307. */
export function readVenueShareSearch(search: Record<string, unknown>): {
  come?: string;
  from?: string;
} {
  const comeRaw = search.come;
  const come =
    comeRaw === true ||
    comeRaw === 1 ||
    comeRaw === "1" ||
    comeRaw === "true" ||
    comeRaw === "yes"
      ? "1"
      : undefined;
  const fromRaw = search.from;
  const from =
    typeof fromRaw === "string"
      ? fromRaw
      : fromRaw != null && fromRaw !== true && fromRaw !== false
        ? String(fromRaw)
        : undefined;
  return {
    ...(come ? { come } : {}),
    ...(from?.trim() ? { from: from.trim() } : {}),
  };
}

export function isComeShareSearch(search: { come?: string; from?: string }): boolean {
  return search.come === "1" || Boolean(search.from?.trim());
}
