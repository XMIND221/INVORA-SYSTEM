import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { SignaturePalette } from '@/lib/signature-canvas/types';

export function GoldDoubleFrame({
  width,
  height,
  palette,
  inset = 24,
}: {
  width: number;
  height: number;
  palette: SignaturePalette;
  inset?: number;
}) {
  const gold = palette.primary;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        <Rect x={inset} y={inset} width={width - inset * 2} height={height - inset * 2} stroke={gold} strokeWidth={1.5} fill="none" opacity={0.9} />
        <Rect x={inset + 10} y={inset + 10} width={width - (inset + 10) * 2} height={height - (inset + 10) * 2} stroke={gold} strokeWidth={0.75} fill="none" opacity={0.5} />
        <Path d={`M${width / 2 - 6},${inset + 4} L${width / 2},${inset - 2} L${width / 2 + 6},${inset + 4}`} stroke={gold} strokeWidth={1} fill="none" />
        <Path d={`M${width / 2 - 6},${height - inset - 4} L${width / 2},${height - inset + 2} L${width / 2 + 6},${height - inset - 4}`} stroke={gold} strokeWidth={1} fill="none" />
      </Svg>
    </View>
  );
}

export function KenteBand({ width, colors }: { width: number; colors: string[] }) {
  return (
    <View style={{ flexDirection: 'row', height: 14, width }} pointerEvents="none">
      {colors.map((c, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
}

export function BotanicalStems({ width, height, palette }: { width: number; height: number; palette: SignaturePalette }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        <Path
          d={`M20,${height - 40} Q60,${height - 120} 40,${height - 200} T80,${height - 320}`}
          stroke={palette.primary}
          strokeWidth={2}
          fill="none"
          opacity={0.7}
        />
        <Path
          d={`M${width - 20},${height - 60} Q${width - 70},${height - 140} ${width - 50},${height - 240}`}
          stroke={palette.accent}
          strokeWidth={1.5}
          fill="none"
          opacity={0.6}
        />
      </Svg>
    </View>
  );
}

export function DiamondDivider({ width, color }: { width: number; color: string }) {
  const cx = width / 2;
  return (
    <Svg width={width} height={20}>
      <Path d={`M24,10 H${cx - 12}`} stroke={color} strokeWidth={1} opacity={0.6} />
      <Path d={`M${cx - 4},10 L${cx},6 L${cx + 4},10 L${cx},14 Z`} fill={color} opacity={0.85} />
      <Path d={`M${cx + 12},10 H${width - 24}`} stroke={color} strokeWidth={1} opacity={0.6} />
    </Svg>
  );
}
