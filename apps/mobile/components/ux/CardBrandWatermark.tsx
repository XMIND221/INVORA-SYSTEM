import { Image, StyleSheet, View, type DimensionValue } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/**
 * Filigrane INVORA pour les blocs sombres (cartes « encre ») : le même symbole officiel
 * que le fond de page (AccueilAmbient), en plus petit nombre et plus discret,
 * pour que le bloc garde la signature de la marque sans gêner la lecture.
 * À placer en premier enfant d'un bloc en `overflow: 'hidden'`.
 */
type Mark = { top?: DimensionValue; bottom?: DimensionValue; left?: DimensionValue; right?: DimensionValue; size: number; rotate: string; weight: number };

const MARKS: Mark[] = [
  { top: -38, right: -34, size: 170, rotate: '-12deg', weight: 1 },
  { bottom: -26, left: -22, size: 96, rotate: '14deg', weight: 0.7 },
  { top: '46%', right: '22%', size: 52, rotate: '-18deg', weight: 0.45 },
];

export function CardBrandWatermark({ intensity = 1 }: { intensity?: number }) {
  return (
    <View style={styles.wrap} pointerEvents="none">
      {MARKS.map((m, i) => (
        <Image
          key={i}
          source={INVORA_BRAND.symboleBlanc}
          resizeMode="contain"
          accessible={false}
          style={{
            position: 'absolute',
            top: m.top,
            bottom: m.bottom,
            left: m.left,
            right: m.right,
            width: m.size,
            height: m.size,
            opacity: 0.1 * m.weight * intensity,
            tintColor: '#B9A6F7',
            transform: [{ rotate: m.rotate }],
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
});
