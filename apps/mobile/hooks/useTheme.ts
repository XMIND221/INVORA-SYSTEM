import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { setThemePreference, subscribeTheme, getThemeSnapshot } from '@/lib/theme-store';
import { colors, gradients } from '@/src/mobile-design/colors';
import type { ThemePreference } from '@/lib/theme-scheme';

export function useTheme() {
  const snapshot = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeSnapshot);
  const setPreference = useCallback((preference: ThemePreference) => {
    return setThemePreference(preference);
  }, []);

  return useMemo(
    () => ({
      preference: snapshot.preference,
      resolvedScheme: snapshot.resolved,
      isDark: snapshot.resolved === 'dark',
      colors,
      gradients,
      setPreference,
    }),
    [snapshot, setPreference],
  );
}

export function useColors() {
  return useTheme().colors;
}
