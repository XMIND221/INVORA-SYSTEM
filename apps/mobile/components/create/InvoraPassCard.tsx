import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, Pattern, Rect, Text as SvgText } from 'react-native-svg';
import { PressableClean } from '@/components/PressableClean';
import { fonts } from '@/constants/theme';

export type PassTier = 'invite' | 'famille' | 'vip' | 'staff';

export type PassPreview = {
  key: string;
  code: string;
  tier: PassTier;
  name: string;
  quantity: number;
  unit: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  zones?: string[];
  perks?: string[];
};

const TONE: Record<PassTier, { bg: string; bg2: string; accent: string; frame: string; line: string }> = {
  invite: { bg: '#121A2B', bg2: '#1A2438', accent: '#AEB8CB', frame: 'rgba(174,184,203,0.22)', line: 'rgba(174,184,203,0.09)' },
  famille: { bg: '#0D211C', bg2: '#142E27', accent: '#A3BDB0', frame: 'rgba(163,189,176,0.22)', line: 'rgba(163,189,176,0.10)' },
  vip: { bg: '#0A0B0D', bg2: '#15151A', accent: '#9D88E6', frame: 'rgba(157,136,230,0.50)', line: 'rgba(157,136,230,0.12)' },
  staff: { bg: '#1C1F25', bg2: '#262A31', accent: '#B5B1A8', frame: 'rgba(181,177,168,0.20)', line: 'rgba(181,177,168,0.07)' },
};

export const PASS_ASPECT = 1.586;

function PassMotif({ tier, line, uid }: { tier: PassTier; line: string; uid: string }) {
  if (tier === 'invite') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 350 221" preserveAspectRatio="xMidYMid slice">
        <G fill="none" stroke={line} strokeWidth={0.6}>
          {Array.from({ length: 16 }, (_, i) => (
            <Circle key={i} cx={372} cy={-24} r={46 + i * 14} />
          ))}
        </G>
      </Svg>
    );
  }
  if (tier === 'famille') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 350 221" preserveAspectRatio="xMidYMid slice">
        <G fill="none" stroke={line} strokeWidth={0.6}>
          {Array.from({ length: 7 }, (_, i) => (
            <G key={i}>
              <Circle cx={170 + i * 34} cy={40} r={46} />
              <Circle cx={170 + i * 34} cy={40} r={30} />
            </G>
          ))}
        </G>
      </Svg>
    );
  }
  if (tier === 'vip') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 350 221" preserveAspectRatio="xMidYMid slice">
        <G fill="none" stroke={line} strokeWidth={0.6}>
          {Array.from({ length: 24 }, (_, i) => (
            <Ellipse key={i} cx={330} cy={200} rx={160} ry={46} rotation={i * 7.5} originX={330} originY={200} />
          ))}
        </G>
      </Svg>
    );
  }
  return (
    <Svg width="100%" height="100%" viewBox="0 0 350 221" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <Pattern id={`${uid}-hatch`} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <Line x1={0} y1={0} x2={0} y2={7} stroke={line} strokeWidth={0.7} />
        </Pattern>
      </Defs>
      <Rect width={350} height={221} fill={`url(#${uid}-hatch)`} />
    </Svg>
  );
}

function Crest({ color }: { color: string }) {
  return (
    <Svg width={30} height={30} viewBox="0 0 30 30">
      <Path d="M15 1.5L28.5 15L15 28.5L1.5 15Z" fill="none" stroke={color} strokeWidth={0.9} />
      <Path d="M15 5L25 15L15 25L5 15Z" fill="none" stroke={color} strokeWidth={0.6} strokeOpacity={0.6} />
      <SvgText
        x={15}
        y={18.6}
        textAnchor="middle"
        fontFamily={fonts.displayMedium}
        fontSize={10}
        fill={color}
      >
        I
      </SvgText>
    </Svg>
  );
}

function PreviewMark({ ink, accent, uid }: { ink: string; accent: string; uid: string }) {
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <View
        style={{
          width: 58,
          height: 58,
          borderRadius: 11,
          backgroundColor: '#E9EBEF',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: 'rgba(0,0,0,0.2)',
        }}
      >
        <Svg width={44} height={44} viewBox="0 0 48 48">
          <Defs>
            <Pattern id={`${uid}-qr`} width={8} height={8} patternUnits="userSpaceOnUse">
              <Rect width={4} height={4} fill={ink} />
              <Rect x={4} y={4} width={4} height={4} fill={ink} />
            </Pattern>
          </Defs>
          <Rect width={48} height={48} fill={`url(#${uid}-qr)`} opacity={0.3} />
          <G fill="none" stroke={ink} strokeWidth={3}>
            <Rect x={1.5} y={1.5} width={13} height={13} rx={2} />
            <Rect x={33.5} y={1.5} width={13} height={13} rx={2} />
            <Rect x={1.5} y={33.5} width={13} height={13} rx={2} />
          </G>
          <Rect x={5} y={5} width={6} height={6} fill={ink} />
          <Rect x={37} y={5} width={6} height={6} fill={ink} />
          <Rect x={5} y={37} width={6} height={6} fill={ink} />
        </Svg>
      </View>
      <Text style={{ fontFamily: fonts.sansBold, fontSize: 8, letterSpacing: 2, color: accent }}>APERÇU</Text>
    </View>
  );
}

export function InvoraPassCard({
  access,
  width,
  height,
  onOpen,
}: {
  access: PassPreview;
  width: number;
  height: number;
  onOpen?: () => void;
}) {
  const tone = TONE[access.tier];
  const uid = access.key.replace(/[^a-z0-9]/gi, '') || 'pass';
  const serial = `N° 01 — ${String(access.quantity).padStart(2, '0')}`;
  const body = (
    <LinearGradient
      colors={[tone.bg2, tone.bg]}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 1 }}
      style={{ width, height, borderRadius: 22, overflow: 'hidden' }}
    >
      <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} pointerEvents="none">
        <PassMotif tier={access.tier} line={tone.line} uid={uid} />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 7,
          right: 7,
          bottom: 7,
          left: 7,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: tone.frame,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 11,
          right: 11,
          bottom: 11,
          left: 11,
          borderRadius: 13,
          borderWidth: 1,
          borderColor: tone.frame,
          opacity: 0.45,
        }}
      />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 18, justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <Crest color={tone.accent} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 9, letterSpacing: 2.2, color: tone.accent }}>
                INVORA · PASS
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  marginTop: 3,
                  fontFamily: fonts.displayMedium,
                  fontSize: 17,
                  letterSpacing: 2.4,
                  color: '#E9EBEF',
                  textTransform: 'uppercase',
                }}
              >
                {access.name}
              </Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
            <Text style={{ fontFamily: fonts.displayMedium, fontSize: 26, lineHeight: 28, color: '#E9EBEF' }}>
              {access.quantity}
            </Text>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 8.5, letterSpacing: 2, color: tone.accent }}>
              {access.unit.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View style={{ gap: 4, flex: 1, paddingRight: 8 }}>
            <View style={{ width: 22, height: 1, backgroundColor: tone.accent, marginBottom: 2 }} />
            <Text style={{ fontFamily: fonts.displayMedium, fontSize: 13, letterSpacing: 1.4, color: '#E9EBEF' }}>{serial}</Text>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 6.5, letterSpacing: 1.6, color: tone.accent, opacity: 0.7 }}>
              INVORA · INVORA · INVORA · INVORA
            </Text>
          </View>
          <PreviewMark ink={tone.bg} accent={tone.accent} uid={uid} />
        </View>
      </View>
    </LinearGradient>
  );

  if (!onOpen) return body;
  return (
    <PressableClean
      onPress={onOpen}
      pressedOpacity={0.96}
      accessibilityRole="button"
      accessibilityLabel={`Découvrir le pass ${access.name}, ${access.quantity} ${access.unit}`}
    >
      {body}
    </PressableClean>
  );
}
