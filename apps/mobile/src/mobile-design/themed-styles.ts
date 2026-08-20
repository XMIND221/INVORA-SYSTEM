import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { peekResolvedScheme, type ResolvedScheme } from '@/lib/theme-store';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * StyleSheet évalué au moment de la lecture, par schéma clair/sombre.
 * Remplace `StyleSheet.create` dès que le bloc référence des tokens de couleur.
 */
export function createThemedStyles<T extends NamedStyles<T> | NamedStyles<any>>(
  factory: () => T,
): T {
  const sheets: Partial<Record<ResolvedScheme, T>> = {};

  const resolveSheet = (): T => {
    const scheme = peekResolvedScheme();
    const existing = sheets[scheme];
    if (existing) return existing;
    const created = StyleSheet.create(factory());
    sheets[scheme] = created;
    return created;
  };

  return new Proxy({} as T, {
    get(_target, prop) {
      return Reflect.get(resolveSheet(), prop);
    },
    has(_target, prop) {
      return Reflect.has(resolveSheet(), prop);
    },
    ownKeys() {
      return Reflect.ownKeys(resolveSheet());
    },
    getOwnPropertyDescriptor(_target, prop) {
      const sheet = resolveSheet();
      const desc = Reflect.getOwnPropertyDescriptor(sheet, prop);
      if (!desc) return undefined;
      return { ...desc, configurable: true };
    },
  });
}
