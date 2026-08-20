export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedScheme = 'light' | 'dark';

export function resolveScheme(
  preference: ThemePreference,
  system: string | null | undefined,
): ResolvedScheme {
  if (preference === 'light' || preference === 'dark') return preference;
  return system === 'light' ? 'light' : 'dark';
}

export function themePreferenceLabel(preference: ThemePreference): string {
  if (preference === 'light') return 'Clair';
  if (preference === 'dark') return 'Sombre';
  return 'Système';
}
