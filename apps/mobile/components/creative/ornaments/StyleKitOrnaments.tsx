import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { StyleKit } from '@/lib/style-kits/types';

type OrnamentProps = {
  kit: StyleKit;
  width: number;
  height: number;
  style?: ViewStyle;
};

export function FloralFrame({ kit, width, height, style }: OrnamentProps) {
  const { accent, primary } = kit.palette;
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Path d={`M12,${height - 12} Q${width / 2},${height - 28} ${width - 12},${height - 12}`} stroke={accent} strokeWidth={1} fill="none" opacity={0.6} />
        <Circle cx={12} cy={height - 12} r={3} fill={accent} opacity={0.5} />
        <Circle cx={width - 12} cy={height - 12} r={3} fill={accent} opacity={0.5} />
        <Path d={`M8,8 Q${width / 2},20 ${width - 8},8`} stroke={primary} strokeWidth={0.5} fill="none" opacity={0.35} />
      </Svg>
    </View>
  );
}

export function KenteBand({ kit, width, style }: OrnamentProps) {
  const colors = [kit.palette.accent, kit.palette.primary, kit.palette.text, kit.palette.accent, kit.palette.primary];
  return (
    <View style={[{ height: 10, flexDirection: 'row', width }, style]} pointerEvents="none">
      {colors.map((c, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: c, opacity: 0.85 }} />
      ))}
    </View>
  );
}

export function NeonGrid({ kit, width, height, style }: OrnamentProps) {
  const { accent } = kit.palette;
  const step = 24;
  const lines: React.ReactNode[] = [];
  for (let x = 0; x < width; x += step) {
    lines.push(<Line key={`v${x}`} x1={x} y1={0} x2={x} y2={height} stroke={accent} strokeWidth={0.5} opacity={0.15} />);
  }
  for (let y = 0; y < height; y += step) {
    lines.push(<Line key={`h${y}`} x1={0} y1={y} x2={width} y2={y} stroke={accent} strokeWidth={0.5} opacity={0.12} />);
  }
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height}>{lines}</Svg>
    </View>
  );
}

export function TicketPerforation({ kit, width, style }: OrnamentProps) {
  const { accent } = kit.palette;
  const dots = Math.floor(width / 8);
  return (
    <View style={[{ height: 6 }, style]} pointerEvents="none">
      <Svg width={width} height={6}>
        {Array.from({ length: dots }).map((_, i) => (
          <Circle key={i} cx={4 + i * 8} cy={3} r={2} fill={accent} opacity={0.45} />
        ))}
      </Svg>
    </View>
  );
}

export function EditorialRule({ kit, width, style }: OrnamentProps) {
  const { accent, text } = kit.palette;
  return (
    <View style={[{ width, height: 1, backgroundColor: `${text}33` }, style]} pointerEvents="none">
      <View style={{ position: 'absolute', left: 0, top: -1, width: width * 0.35, height: 3, backgroundColor: accent, opacity: 0.7 }} />
    </View>
  );
}

export function FilmGrainOverlay({ kit, style }: Omit<OrnamentProps, 'width' | 'height'>) {
  if (kit.effects.grain <= 0) return null;
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: 'rgba(255,255,255,0.04)', opacity: kit.effects.grain * 2 },
        style,
      ]}
      pointerEvents="none"
    />
  );
}

export function LaurelCorners({ kit, width, height, style }: OrnamentProps) {
  const { accent } = kit.palette;
  const s = kit.ornament.intensity * 0.8;
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Path d="M8,8 Q16,4 20,12 Q12,16 8,8" stroke={accent} strokeWidth={1} fill="none" opacity={s} />
        <Path d={`M${width - 8},8 Q${width - 16},4 ${width - 20},12 Q${width - 12},16 ${width - 8},8`} stroke={accent} strokeWidth={1} fill="none" opacity={s} />
      </Svg>
    </View>
  );
}

export function DiamondFrame({ kit, width, height, style }: OrnamentProps) {
  const { accent } = kit.palette;
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Rect x={width / 2 - 10} y={12} width={20} height={20} stroke={accent} strokeWidth={1} fill="none" transform={`rotate(45 ${width / 2} 22)`} opacity={0.7} />
      </Svg>
    </View>
  );
}

export function PrismScatter({ kit, width, height, style }: OrnamentProps) {
  const { accent, primary } = kit.palette;
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Circle cx={width * 0.15} cy={height * 0.2} r={4} fill={accent} opacity={0.35} />
        <Circle cx={width * 0.85} cy={height * 0.15} r={3} fill={primary} opacity={0.25} />
        <Circle cx={width * 0.75} cy={height * 0.8} r={5} fill={accent} opacity={0.2} />
      </Svg>
    </View>
  );
}

export function CircuitRail({ kit, width, height, style }: OrnamentProps) {
  const { accent } = kit.palette;
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Line x1={width - 20} y1={0} x2={width - 20} y2={height} stroke={accent} strokeWidth={2} opacity={0.25} />
        <Line x1={width - 28} y1={height * 0.3} x2={width - 12} y2={height * 0.3} stroke={accent} strokeWidth={1} opacity={0.35} />
        <Line x1={width - 28} y1={height * 0.6} x2={width - 12} y2={height * 0.6} stroke={accent} strokeWidth={1} opacity={0.35} />
      </Svg>
    </View>
  );
}

export function GoldFoil({ kit, width, height, style }: OrnamentProps) {
  if (kit.effects.foil <= 0) return null;
  const { accent } = kit.palette;
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={accent} stopOpacity={kit.effects.foil * 0.15} />
            <Stop offset="0.5" stopColor="#FFF" stopOpacity={kit.effects.foil * 0.08} />
            <Stop offset="1" stopColor={accent} stopOpacity={kit.effects.foil * 0.12} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#foil)" />
      </Svg>
    </View>
  );
}

export function PolaroidStack({ kit, width, style }: OrnamentProps) {
  const { surface, accent } = kit.palette;
  return (
    <View style={[{ width: Math.min(width * 0.35, 80), height: 56, alignSelf: 'center' }, style]} pointerEvents="none">
      <View style={{ position: 'absolute', top: 4, left: 8, width: '85%', height: '80%', backgroundColor: `${surface}22`, borderWidth: 1, borderColor: `${accent}44`, transform: [{ rotate: '-4deg' }] }} />
      <View style={{ position: 'absolute', top: 0, left: 0, width: '85%', height: '80%', backgroundColor: `${surface}33`, borderWidth: 1, borderColor: `${accent}66` }} />
    </View>
  );
}

export function StyleKitOrnamentLayer({
  kit,
  width = 320,
  height = 480,
}: {
  kit: StyleKit;
  width?: number;
  height?: number;
}) {
  const props = { kit, width, height };
  const intensity = kit.ornament.intensity;

  return (
    <>
      {kit.ornament.assetKey === 'floral-frame' ? <FloralFrame {...props} /> : null}
      {kit.ornament.assetKey === 'kente-band' || kit.ornament.style === 'kente' ? (
        <KenteBand {...props} style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
      ) : null}
      {kit.ornament.assetKey === 'neon-grid' ? <NeonGrid {...props} /> : null}
      {kit.ornament.assetKey === 'ticket-perforation' ? (
        <TicketPerforation {...props} style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }} />
      ) : null}
      {kit.ornament.assetKey === 'editorial-rule' ? (
        <EditorialRule {...props} style={{ position: 'absolute', top: '18%', left: 16, right: 16 }} />
      ) : null}
      {kit.ornament.assetKey === 'laurel-corners' ? <LaurelCorners {...props} /> : null}
      {kit.ornament.assetKey === 'diamond-frame' ? <DiamondFrame {...props} /> : null}
      {kit.ornament.assetKey === 'prism-scatter' ? <PrismScatter {...props} /> : null}
      {kit.ornament.assetKey === 'circuit-rail' || kit.ornament.style === 'circuit' ? <CircuitRail {...props} /> : null}
      {kit.ornament.assetKey === 'gold-foil' ? <GoldFoil {...props} /> : null}
      {kit.ornament.assetKey === 'polaroid-stack' ? (
        <PolaroidStack {...props} style={{ position: 'absolute', top: '12%', right: 12 }} />
      ) : null}
      {kit.ornament.assetKey === 'film-grain' || kit.effects.grain > 0 ? <FilmGrainOverlay kit={kit} /> : null}
      {kit.effects.glow > 0 ? (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: kit.palette.accent, opacity: kit.effects.glow * 0.06 }]}
          pointerEvents="none"
        />
      ) : null}
      {intensity > 0 && kit.frame.style === 'gold-frame' ? (
        <View
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            right: 8,
            bottom: 8,
            borderWidth: 1,
            borderColor: kit.palette.accent,
            borderRadius: kit.frame.borderRadius,
            opacity: intensity * 0.8,
          }}
          pointerEvents="none"
        />
      ) : null}
    </>
  );
}
