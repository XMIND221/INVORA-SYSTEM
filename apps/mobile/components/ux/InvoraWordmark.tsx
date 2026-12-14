import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/** Proportions du mot officiel (fichiers typo-encre / typo-nuit, 901 × 185). */
const RATIO = 901 / 185;

type Props = {
  /** Hauteur du mot (le « i » compris). */
  height: number;
  /** `nuit` : « i » or + lettres claires (fond sombre). `encre` : version claire officielle. */
  tone?: 'nuit' | 'encre';
  /** Couleur unique optionnelle (affiches) : garde le dessin officiel, change seulement la teinte. */
  tint?: string;
  style?: StyleProp<ImageStyle>;
};

/** Mot INVORA officiel — toujours l'image du logo final, jamais une police. */
export function InvoraWordmark({ height, tone = 'nuit', tint, style }: Props) {
  return (
    <Image
      source={tone === 'nuit' ? INVORA_BRAND.typographieNuit : INVORA_BRAND.typographie}
      style={[{ width: Math.round(height * RATIO), height, resizeMode: 'contain' }, tint ? { tintColor: tint } : null, style]}
      accessibilityLabel="INVORA"
    />
  );
}
