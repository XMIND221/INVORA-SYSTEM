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

function flattenStyle(
  style: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>),
  pressed: boolean,
): StyleProp<ViewStyle>[] {
  const resolved = typeof style === 'function' ? style({ pressed }) : style;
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
  delayPressOut = 0,
  android_ripple = null,
  children,
  ...rest
}: PressableCleanProps) {
  return (
    <Pressable
      disabled={disabled}
      delayPressOut={delayPressOut}
      android_ripple={android_ripple ?? undefined}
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
