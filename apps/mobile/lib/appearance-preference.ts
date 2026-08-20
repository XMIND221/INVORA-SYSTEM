import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemePreference } from '@/lib/theme-scheme';

const STORAGE_KEY = 'invora.color-scheme.v1';

let memory: ThemePreference | null = null;

export function peekAppearancePreference(): ThemePreference | null {
  return memory;
}

export async function readAppearancePreference(): Promise<ThemePreference> {
  if (memory) return memory;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === 'system' || raw === 'light' || raw === 'dark') {
      memory = raw;
      return raw;
    }
  } catch {
    /* ignore */
  }
  memory = 'system';
  return 'system';
}

export async function writeAppearancePreference(preference: ThemePreference): Promise<void> {
  memory = preference;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, preference);
  } catch {
    /* ignore */
  }
}
