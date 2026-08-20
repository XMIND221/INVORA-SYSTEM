const NEUTRAL: [string, string, string] = ['', '', ''];

/** Cover réelle répétée, ou fallback neutre — jamais Unsplash d’un autre lieu. */
export function galleryFromCoverUri(cover: string | null | undefined): [string, string, string] {
  const uri = cover?.trim() ?? '';
  if (!uri) return NEUTRAL;
  return [uri, uri, uri];
}
