import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import QRCode from 'react-native-qrcode-svg';
import type { CardModel, FormFamily } from './types';

/** Taille minimale lisible pour un QR en preview mobile. */
export const MIN_QR_DISPLAY_PX = 56;

export function familyBaseSize(family: FormFamily): { w: number; h: number } {
  switch (family) {
    case 'vertical':
      return { w: 300, h: 480 };
    case 'operational':
    case 'access':
      return { w: 300, h: 440 };
    case 'glass':
      return { w: 350, h: 240 };
    case 'media':
      return { w: 320, h: 460 };
    case 'prestige':
      return { w: 360, h: 260 };
    case 'executive':
      return { w: 360, h: 240 };
    case 'holographic':
      return { w: 350, h: 240 };
    default:
      return { w: 300, h: 480 };
  }
}

export function accentOf(model: CardModel): string {
  return model.spec.accentShift ?? model.universe.accent;
}

export function shade(hex: string, pct: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + pct));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + pct));
  const b = Math.max(0, Math.min(255, (n & 255) + pct));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function Barcode({
  value,
  width,
  height,
  color,
}: {
  value: string;
  width: number;
  height: number;
  color: string;
}) {
  const seed = hashStr(value || 'INVORA');
  const bars: React.ReactElement[] = [];
  let x = 0;
  let i = 0;
  while (x < width) {
    const w = 1 + (hashStr(`${seed}:${i}`) % 4);
    if (i % 2 === 0) bars.push(<Rect key={i} x={x} y={0} width={w} height={height} fill={color} />);
    x += w + (1 + (hashStr(`${seed}:g:${i}`) % 2));
    i++;
  }
  return (
    <Svg width={width} height={height}>
      {bars}
    </Svg>
  );
}

/** QR scannable — fond blanc garanti, taille plancher, plafonnée à la carte. */
export function ScannableQr({
  value,
  size,
  maxBox,
}: {
  value: string;
  size: number;
  maxBox?: number;
}) {
  const cap = maxBox ?? size * 1.5;
  const box = Math.min(Math.max(40, Math.round(size)), Math.max(40, Math.round(cap)));
  const module = Math.max(36, Math.round(box * 0.76));

  return (
    <View style={[qrStyles.shell, { width: box, height: box, borderRadius: box * 0.12 }]}>
      <QRCode value={value || 'INVORA'} size={module} backgroundColor="#FFFFFF" color="#111111" />
    </View>
  );
}

export function Brand({ color, scale }: { color: string; scale: number }) {
  const ls = Math.min(4 * scale, 3.2);
  return (
    <Text style={[styles.display, { color, fontSize: 12 * scale, letterSpacing: ls }]}>INVORA</Text>
  );
}

export function Field({
  label,
  value,
  color,
  muted,
  scale,
  align = 'left',
  flex,
}: {
  label: string;
  value?: string;
  color: string;
  muted: string;
  scale: number;
  align?: 'left' | 'right';
  flex?: number;
}) {
  return (
    <View
      style={{
        flex: flex ?? 1,
        minWidth: 0,
        alignItems: align === 'right' ? 'flex-end' : 'flex-start',
      }}
    >
      <Text style={[styles.mono, { fontSize: 8.5 * scale, letterSpacing: 1.2 * scale, color: muted }]}>
        {label.toUpperCase()}
      </Text>
      <Text
        style={[styles.display, { fontSize: 13 * scale, color: value ? color : muted, marginTop: 2 * scale }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {value ?? '—'}
      </Text>
    </View>
  );
}

export function ZoneChip({ label, accent, color, scale }: { label: string; accent: string; color: string; scale: number }) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: `${accent}55`,
        backgroundColor: `${accent}22`,
        borderRadius: 999,
        paddingHorizontal: 8 * scale,
        paddingVertical: 3 * scale,
        marginRight: 6 * scale,
        marginBottom: 6 * scale,
        maxWidth: '100%',
      }}
    >
      <Text style={[styles.mono, { fontSize: 9 * scale, letterSpacing: 0.8 * scale, color }]} numberOfLines={1}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

export function HolderPhoto({
  name,
  size,
  scale,
  accent,
  text,
  line,
}: {
  name?: string;
  size: number;
  scale: number;
  accent: string;
  text: string;
  line: string;
}) {
  const initials = (name ?? '')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 14 * scale,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: line,
        backgroundColor: `${accent}44`,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Text style={[styles.display, { fontSize: size * 0.32, color: text, fontWeight: '600' }]}>{initials || '?'}</Text>
    </View>
  );
}

/** Pied de carte : colonne gauche flexible + QR fixe (ne se comprime jamais). */
export function CardFooterRow({
  left,
  qrValue,
  qrSize,
  maxQrBox,
}: {
  left: React.ReactNode;
  qrValue: string;
  qrSize: number;
  maxQrBox?: number;
}) {
  return (
    <View style={layoutStyles.footerRow}>
      <View style={layoutStyles.footerLeft}>{left}</View>
      <View style={layoutStyles.qrSlot}>
        <ScannableQr value={qrValue} size={qrSize} maxBox={maxQrBox} />
      </View>
    </View>
  );
}

/** En-tête : marque + libellé droit tronqué. */
export function CardHeaderRow({
  right,
  scale,
  text,
  muted,
}: {
  right: string;
  scale: number;
  text: string;
  muted: string;
}) {
  return (
    <View style={layoutStyles.headerRow}>
      <View style={layoutStyles.headerBrand}>
        <Brand color={text} scale={scale} />
      </View>
      <Text
        style={[styles.mono, { flex: 1, textAlign: 'right', fontSize: 9 * scale, color: muted, letterSpacing: 1.2 * scale, marginLeft: 8 }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {right}
      </Text>
    </View>
  );
}

const qrStyles = StyleSheet.create({
  shell: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});

const layoutStyles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  headerBrand: { flexShrink: 0 },
  footerRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', width: '100%', gap: 10 },
  footerLeft: { flex: 1, minWidth: 0, paddingRight: 4 },
  qrSlot: { flexShrink: 0 },
});

const styles = StyleSheet.create({
  display: { fontFamily: 'SpaceGrotesk_700Bold' },
  mono: { fontFamily: 'Inter_500Medium' },
});
