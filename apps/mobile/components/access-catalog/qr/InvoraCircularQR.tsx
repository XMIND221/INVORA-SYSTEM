// INVORA — QR circulaire (React Native + web via react-native-svg).
// Remplace le QR carré DANS le disque ivoire existant du pass : même token, même taille de module.
import React, { useMemo } from 'react';
import { Image, View, ViewStyle, StyleProp } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import Svg, { Path } from 'react-native-svg';
import { buildCircularQR, EyeShape } from './circularQr';

export const QR_COLORS = {
  ink: '#0B0E13',     // points, repères — ne pas éclaircir (contraste)
  paper: '#F6F4EF',   // disque ivoire (INK.qrPaper)
  copper: '#E2A386',  // ornement cuivre (option)
  copperDeep: '#D98A4A',
};

type Props = {
  value: string;                         // le token EXISTANT du pass, tel quel
  size: number;                          // diamètre du disque ivoire, en pt
  eyes?: EyeShape;                       // 'round' (défaut) | 'rounded'
  ornament?: 'ink' | 'copper';           // couleur des points décoratifs (défaut 'ink')
  symbol?: 'ink' | 'copper' | 'none';    // symbole INVORA au centre (défaut 'ink')
  quietBand?: 0 | 1;                     // 1 = bande vide autour du carré (prudence max)
  paper?: string | null;                 // fond du disque ; null = transparent (si le parent dessine déjà le disque)
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function InvoraCircularQR({
  value, size, eyes = 'round', ornament = 'ink', symbol = 'ink', quietBand = 0,
  paper = QR_COLORS.paper, style, accessibilityLabel = 'QR code du pass',
}: Props) {
  const g = useMemo(
    () => buildCircularQR(value, { ecLevel: 'H', eyes, logo: symbol !== 'none', quietBand }),
    [value, eyes, symbol, quietBand],
  );

  return (
    <View
      style={[{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: paper ?? 'transparent' }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <Svg width={size} height={size} viewBox={g.viewBox}>
        <Path d={g.data} fill={QR_COLORS.ink} />
        <Path d={g.ornament} fill={ornament === 'copper' ? QR_COLORS.copper : QR_COLORS.ink} />
        <Path d={g.eyes} fill={QR_COLORS.ink} />
      </Svg>
      {g.logoRadius ? (
        // Symbole officiel (image du logo final), jamais redessiné.
        <Image
          source={INVORA_BRAND.symboleNoir}
          resizeMode="contain"
          accessible={false}
          style={{
            position: 'absolute',
            width: (size * g.logoRadius) / g.radius,
            height: (size * g.logoRadius) / g.radius,
            left: size / 2 - (size * g.logoRadius) / g.radius / 2,
            top: size / 2 - (size * g.logoRadius) / g.radius / 2,
            ...(symbol === 'copper' ? { tintColor: QR_COLORS.copperDeep } : null),
          }}
        />
      ) : null}
    </View>
  );
}
