/** Normalise un chemin iOS/Android pour le partage natif (file://). */
export function normalizeShareableFileUri(uri: string): string {
  const trimmed = uri.trim();
  if (!trimmed) return trimmed;

  if (
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    trimmed.startsWith('ph://') ||
    trimmed.startsWith('assets-library://')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return `file://${trimmed}`;
  }

  return trimmed;
}

export function isShareableLocalFile(uri: string): boolean {
  const normalized = normalizeShareableFileUri(uri);
  return (
    normalized.startsWith('file://') ||
    normalized.startsWith('content://') ||
    normalized.startsWith('ph://') ||
    normalized.startsWith('assets-library://')
  );
}
