import { Appearance } from 'react-native';
import {
  peekAppearancePreference,
  readAppearancePreference,
  writeAppearancePreference,
} from '@/lib/appearance-preference';
import { resolveScheme, type ResolvedScheme, type ThemePreference } from '@/lib/theme-scheme';
import { applyColorTokens } from '@/src/mobile-design/colors';
import { rebuildShadows } from '@/src/mobile-design/shadows';
import { rebuildSurfaces } from '@/src/mobile-design/surfaces';
import { rebuildTypography } from '@/src/mobile-design/typography';

export type ThemeSnapshot = {
  preference: ThemePreference;
  resolved: ResolvedScheme;
};

export type { ResolvedScheme, ThemePreference };

const listeners = new Set<() => void>();

let snapshot: ThemeSnapshot = {
  preference: peekAppearancePreference() ?? 'system',
  resolved: resolveScheme(
    peekAppearancePreference() ?? 'system',
    Appearance.getColorScheme(),
  ),
};

applyThemeTokens(snapshot.resolved);

function applyThemeTokens(scheme: ResolvedScheme): void {
  applyColorTokens(scheme);
  rebuildSurfaces();
  rebuildShadows(scheme);
  rebuildTypography();
}

function applyNativeColorScheme(preference: ThemePreference): void {
  const setScheme = Appearance.setColorScheme;
  if (typeof setScheme !== 'function') return;
  setScheme(preference === 'system' ? null : preference);
}

function emit(next: ThemeSnapshot): void {
  if (snapshot.preference === next.preference && snapshot.resolved === next.resolved) {
    return;
  }
  snapshot = next;
  applyThemeTokens(next.resolved);
  applyNativeColorScheme(next.preference);
  listeners.forEach((fn) => fn());
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getThemeSnapshot(): ThemeSnapshot {
  return snapshot;
}

export function peekResolvedScheme(): ResolvedScheme {
  return snapshot.resolved;
}

export function getThemePreference(): ThemePreference {
  return snapshot.preference;
}

export function setResolvedFromSystem(system: string | null | undefined): void {
  if (snapshot.preference !== 'system') return;
  emit({
    preference: 'system',
    resolved: resolveScheme('system', system),
  });
}

export async function hydrateAppearancePreference(): Promise<void> {
  const preference = await readAppearancePreference();
  emit({
    preference,
    resolved: resolveScheme(preference, Appearance.getColorScheme()),
  });
}

export async function setThemePreference(preference: ThemePreference): Promise<void> {
  await writeAppearancePreference(preference);
  emit({
    preference,
    resolved: resolveScheme(preference, Appearance.getColorScheme()),
  });
}
