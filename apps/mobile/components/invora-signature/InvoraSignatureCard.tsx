import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { CardModel } from '@/lib/invora-signature-library/types';
import { familyBaseSize, shade } from '@/lib/invora-signature-library/signature-primitives';
import { renderSignatureFamily } from '@/lib/invora-signature-library/signature-families';
import { CardEntrance } from '@/lib/invora-signature-library/signature-card-animations';

export type InvoraSignatureCardProps = {
  model: CardModel;
  qrValue: string;
  width: number;
  height: number;
  animated?: boolean;
};

/**
 * Canvas export — scale basé sur la largeur (évite l'écrasement vertical en preview).
 * Les animations (shine, holo, scanline) sont actives par défaut.
 */
export function InvoraSignatureCard({ model, qrValue, width, height, animated = true }: InvoraSignatureCardProps) {
  const u = model.universe;
  const { w: baseW, h: baseH } = familyBaseSize(model.spec.family);
  const pad = Math.max(12, Math.min(width, height) * 0.05);
  const scale = (width - pad * 2) / baseW;
  const cardW = baseW * scale;
  const cardH = baseH * scale;
  const top = Math.max(0, (height - cardH) / 2);

  const card = (
    <View style={{ width: cardW, height: cardH }}>
      {renderSignatureFamily({ model, qrValue, scale, cardW, cardH })}
    </View>
  );

  return (
    <View style={[styles.canvas, { width, height }]}>
      <LinearGradient
        colors={[shade(u.bgSolid, 8), u.bgSolid, shade(u.bgSolid, -14)]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ alignSelf: 'center', marginTop: top }}>
        {animated ? <CardEntrance>{card}</CardEntrance> : card}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { overflow: 'hidden', position: 'relative' },
});
