import { Image } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/** Symbole officiel blanc. La couleur du pack est le blanc : on ne reteint pas la marque. */
export function InvoraAccessSymbol({ size, opacity = 1 }: { size: number; color?: string; opacity?: number }) {
  return (
    <Image
      source={INVORA_BRAND.symboleBlanc}
      style={{ width: size, height: size, opacity }}
      resizeMode="contain"
      accessibilityLabel="INVORA"
    />
  );
}

/** Logotype officiel — image, jamais une police retapée. */
export function InvoraAccessWordmark({ height = 12 }: { height?: number }) {
  return (
    <Image
      source={INVORA_BRAND.typographieNuit}
      style={{ height, width: height * (901 / 185) }}
      resizeMode="contain"
      accessibilityLabel="INVORA"
    />
  );
}
