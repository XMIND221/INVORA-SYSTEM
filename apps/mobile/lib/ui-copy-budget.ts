const MAX_HINT_CHARS = 80;

/** Dev guard — évite les paragraphes permanents dans les shells UI. */
export function guardUiCopy(label: string, text: string | undefined): string | undefined {
  if (!text?.trim()) return undefined;
  const trimmed = text.trim();
  if (__DEV__ && trimmed.length > MAX_HINT_CHARS) {
    console.warn(`[ui-copy] "${label}" dépasse ${MAX_HINT_CHARS} car. (${trimmed.length})`);
  }
  return trimmed;
}

export function truncateUiCopy(text: string, max = MAX_HINT_CHARS): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
}
