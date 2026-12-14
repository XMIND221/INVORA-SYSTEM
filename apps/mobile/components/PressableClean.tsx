import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type PressableCleanProps = PressableProps & {
  /** Opacité pendant l'appui uniquement — revient à 1 au relâchement. */
  pressedOpacity?: number;
  /** Désactive tout feedback visuel (backdrop, zones transparentes). */
  feedback?: 'opacity' | 'none';
};

function flattenStyle(style: PressableProps['style'], pressed: boolean): StyleProp<ViewStyle>[] {
  const resolved =
    typeof style === 'function'
      ? (style as (state: { pressed: boolean }) => StyleProp<ViewStyle>)({ pressed })
      : style;
  if (resolved == null) return [];
  return Array.isArray(resolved) ? resolved : [resolved];
}

/**
 * Pressable sans ripple Android ni état visuel persistant après relâchement.
 */
export function PressableClean({
  style,
  pressedOpacity = 0.82,
  feedback = 'opacity',
  disabled,
  children,
  accessibilityRole,
  accessibilityState,
  ...rest
}: PressableCleanProps) {
  // Accessibilité : un élément touchable est annoncé comme bouton (VoiceOver / TalkBack),
  // sauf si l'appelant précise un autre rôle (onglet, lien…).
  const role = accessibilityRole ?? (rest.onPress ? 'button' : undefined);
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={disabled ? { ...accessibilityState, disabled: true } : accessibilityState}
      disabled={disabled}
      style={(state) => [
        ...flattenStyle(style, state.pressed),
        feedback === 'opacity' && state.pressed && !disabled
          ? { opacity: pressedOpacity }
          : { opacity: 1 },
      ]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}
