import { Appearance } from 'react-native';
import {
  peekAppearancePreference,
  readAppearancePreference,
  writeAppearancePreference,
} from '@/lib/appearance-preference';
import type { ResolvedScheme, ThemePreference } from '@/lib/theme-scheme';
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

/**
 * Le thème suit l'espace actif, jamais le téléphone ni un réglage :
 * organisateur = « Pierre & Améthyste » (clair), visiteur = « Nuit améthyste » (sombre).
 * Avant connexion, l'app est dans l'univers visiteur.
 */
export type ThemeSpace = 'organisateur' | 'visiteur';
let activeSpace: ThemeSpace = 'visiteur';

function schemeForSpace(space: ThemeSpace): ResolvedScheme {
  return space === 'organisateur' ? 'light' : 'dark';
}

let snapshot: ThemeSnapshot = {
  preference: peekAppearancePreference() ?? 'system',
  resolved: schemeForSpace(activeSpace),
};

applyThemeTokens(snapshot.resolved);

function applyThemeTokens(scheme: ResolvedScheme): void {
  applyColorTokens(scheme);
  rebuildSurfaces();
  rebuildShadows(scheme);
  rebuildTypography();
}

function applyNativeColorScheme(resolved: ResolvedScheme): void {
  const setScheme = Appearance.setColorScheme;
  if (typeof setScheme !== 'function') return;
  setScheme(resolved);
}

function emit(next: ThemeSnapshot): void {
  if (snapshot.preference === next.preference && snapshot.resolved === next.resolved) {
    return;
  }
  snapshot = next;
  applyThemeTokens(next.resolved);
  applyNativeColorScheme(next.resolved);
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

/** Le thème ne suit plus le téléphone : conservé pour compatibilité. */
export function setResolvedFromSystem(_system: string | null | undefined): void {}

/** Bascule de thème liée à l'espace (appelée par InvoraExperienceProvider). */
export function setThemeSpace(space: ThemeSpace): void {
  activeSpace = space;
  emit({ preference: snapshot.preference, resolved: schemeForSpace(space) });
}

export function getThemeSpace(): ThemeSpace {
  return activeSpace;
}

export async function hydrateAppearancePreference(): Promise<void> {
  const preference = await readAppearancePreference();
  emit({ preference, resolved: schemeForSpace(activeSpace) });
}

/** Ancien réglage clair/sombre : mémorisé mais sans effet (thème lié à l'espace). */
export async function setThemePreference(preference: ThemePreference): Promise<void> {
  await writeAppearancePreference(preference);
  emit({ preference, resolved: schemeForSpace(activeSpace) });
}
