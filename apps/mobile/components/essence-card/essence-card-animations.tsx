import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { CardEntrance, CardShineOverlay } from '@/lib/invora-signature-library/signature-card-animations';
import { useCoverDisplayUri } from '@/services/cover-upload.service';

type PhotoProps = {
  coverUri: string | null;
  animated?: boolean;
};

/** Photo plein écran avec léger zoom Ken Burns. */
export function EssencePhotoLayer({ coverUri, animated = true }: PhotoProps) {
  const displayUri = useCoverDisplayUri(coverUri);
  const zoom = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!animated || !displayUri) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(zoom, {
          toValue: 1.05,
          duration: 9000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(zoom, {
          toValue: 1,
          duration: 9000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animated, displayUri, zoom]);

  const content = displayUri ? (
    <Image source={{ uri: displayUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
  ) : (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#1a1a1a' }]} />
  );

  if (!animated || !displayUri) return content;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom }] }]}>
      {content}
    </Animated.View>
  );
}

type ShellProps = {
  width: number;
  height: number;
  animated?: boolean;
  children: ReactNode;
};

/** Entrée sur la Mother Card essence. */
export function EssenceCardAnimatedShell({ width, height, animated = true, children }: ShellProps) {
  if (!animated) return <>{children}</>;
  return <CardEntrance style={{ width, height }}>{children}</CardEntrance>;
}

export { CardShineOverlay as EssenceCardShine };
