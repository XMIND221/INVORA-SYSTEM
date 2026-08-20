const META_LINE =
  /^\[(?:signature|line|substyle|invora_card|category):[^\]]+\]$/i;

/** Retire les métadonnées techniques de la description / sous-titre événement. */
export function stripEventMetadata(text: string | undefined | null): string {
  if (!text?.trim()) return '';
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !META_LINE.test(line) && !/^\[[^\]]+\]$/.test(line))
    .join('\n')
    .trim();
}

export function parseDescriptionSignatureRef(description: string | undefined | null): string | undefined {
  if (!description) return undefined;
  const match = description.match(/\[signature:([^\]]+)\]/i);
  return match?.[1]?.trim() || undefined;
}
