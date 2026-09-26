const NEUTRAL: string[] = [];

/** Cover réelle unique — jamais Unsplash d’un autre lieu, jamais 3× la même image. */
export function uniqueCoverUris(cover: string | null | undefined): string[] {
  const uri = cover?.trim() ?? '';
  return uri ? [uri] : NEUTRAL;
}

/** @deprecated Préférer uniqueCoverUris — conservé pour les tests de neutralité. */
export function galleryFromCoverUri(cover: string | null | undefined): [string, string, string] {
  const uri = cover?.trim() ?? '';
  if (!uri) return ['', '', ''];
  return [uri, uri, uri];
}
