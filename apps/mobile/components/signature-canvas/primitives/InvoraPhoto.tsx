import { Image, ImageBackground, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export type InvoraPhotoMode =
  | 'arch'
  | 'oval'
  | 'rect'
  | 'circle'
  | 'full-bleed'
  | 'left-column'
  | 'story-hero';

type BaseProps = {
  uri: string;
  width: number;
  height: number;
  borderRadius?: number;
  overlay?: [string, string];
};

/** Photo uploadée uniquement — jamais de dégradé placeholder */
export function InvoraPhoto({
  uri,
  width,
  height,
  mode,
  borderRadius = 0,
  overlay,
}: BaseProps & { mode: InvoraPhotoMode }) {
  switch (mode) {
    case 'full-bleed':
    case 'story-hero':
      return (
        <ImageBackground source={{ uri }} style={{ width, height }} resizeMode="cover">
          {overlay ? (
            <LinearGradient colors={overlay} style={StyleSheet.absoluteFill} />
          ) : null}
        </ImageBackground>
      );
    case 'left-column':
      return (
        <View style={{ width, height, overflow: 'hidden' }}>
          <Image source={{ uri }} style={{ width, height }} resizeMode="cover" />
        </View>
      );
    case 'arch':
      return (
        <View style={{ width, height: height + width * 0.1, alignItems: 'center', overflow: 'hidden' }}>
          <View
            style={{
              width,
              height: width * 1.12,
              borderBottomLeftRadius: width,
              borderBottomRightRadius: width,
              overflow: 'hidden',
            }}
          >
            <Image source={{ uri }} style={{ width, height: width * 1.12 }} resizeMode="cover" />
          </View>
        </View>
      );
    case 'oval':
      return (
        <View
          style={{
            width,
            height,
            borderRadius: width / 2,
            overflow: 'hidden',
            borderWidth: 3,
            borderColor: 'rgba(139,115,85,0.35)',
          }}
        >
          <Image source={{ uri }} style={{ width, height }} resizeMode="cover" />
        </View>
      );
    case 'circle':
      return (
        <View style={{ width, height, borderRadius: width / 2, overflow: 'hidden' }}>
          <Image source={{ uri }} style={{ width, height }} resizeMode="cover" />
        </View>
      );
    case 'rect':
    default:
      return (
        <View style={{ width, height, borderRadius, overflow: 'hidden' }}>
          <Image source={{ uri }} style={{ width, height }} resizeMode="cover" />
        </View>
      );
  }
}
