import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { VenueSocialNetworkId } from '@/lib/venue-social-constellations';

type Props = {
  id: VenueSocialNetworkId;
  size?: number;
};

const INSTAGRAM_RAMP = ['#F58529', '#DD2A7B', '#8134AF'] as const;

/** Marques réseau — icône d’app officielle, pas un point de couleur. */
export function VenueSocialNetworkMark({ id, size = 36 }: Props) {
  const glyph = Math.round(size * 0.58);
  const radius = Math.max(8, Math.round(size * 0.28));

  if (id === 'instagram-post' || id === 'instagram-story') {
    return (
      <LinearGradient
        colors={[...INSTAGRAM_RAMP]}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={[styles.tile, { width: size, height: size, borderRadius: radius }]}
      >
        <Ionicons name="logo-instagram" size={glyph} color="#FFFFFF" />
      </LinearGradient>
    );
  }

  if (id === 'facebook-og') {
    return (
      <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: '#1877F2' }]}>
        <Ionicons name="logo-facebook" size={glyph} color="#FFFFFF" />
      </View>
    );
  }

  if (id === 'whatsapp-status') {
    return (
      <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: '#25D366' }]}>
        <Ionicons name="logo-whatsapp" size={glyph} color="#FFFFFF" />
      </View>
    );
  }

  if (id === 'snapchat-story') {
    return (
      <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: '#FFFC00' }]}>
        <Ionicons name="logo-snapchat" size={glyph} color="#111111" />
      </View>
    );
  }

  if (id === 'tiktok-sequence') {
    const offset = Math.max(1, Math.round(size * 0.06));
    return (
      <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: '#010101' }]}>
        <Ionicons
          name="logo-tiktok"
          size={glyph}
          color="#25F4EE"
          style={{ position: 'absolute', transform: [{ translateX: -offset }, { translateY: -offset }] }}
        />
        <Ionicons
          name="logo-tiktok"
          size={glyph}
          color="#FE2C55"
          style={{ position: 'absolute', transform: [{ translateX: offset }, { translateY: offset }] }}
        />
        <Ionicons name="logo-tiktok" size={glyph} color="#FFFFFF" />
      </View>
    );
  }

  if (id === 'linkedin-og') {
    return (
      <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: '#0A66C2' }]}>
        <Ionicons name="logo-linkedin" size={glyph} color="#FFFFFF" />
      </View>
    );
  }

  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: '#2B3340' }]} />
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
