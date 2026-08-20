import { useEffect, type ReactNode } from 'react';
import { Appearance } from 'react-native';
import { hydrateAppearancePreference, setResolvedFromSystem } from '@/lib/theme-store';

/**
 * Hydrate la préférence d’apparence et suit le thème système.
 * Les écrans s’abonnent via `useTheme()` (store, pas uniquement ce contexte).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void hydrateAppearancePreference();
  }, []);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setResolvedFromSystem(colorScheme);
    });
    return () => sub.remove();
  }, []);

  return <>{children}</>;
}
