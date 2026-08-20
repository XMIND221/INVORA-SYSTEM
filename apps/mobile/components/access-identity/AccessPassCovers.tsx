import type { ReactElement } from 'react';
import { Platform, StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Pattern,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import type { PassType } from '@/lib/access-identity/types';

/**
 * Port fidèle des 20 covers SVG du studio officiel
 * (`access-identity-studio-main/src/components/pass-config.tsx`).
 * Aucun redesign — mêmes formes, mêmes couleurs, même viewBox 400×300.
 */

const MONO_FONT = Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' });
const DISPLAY_BOLD = 'SpaceGrotesk_700Bold';
const DISPLAY_SEMIBOLD = 'SpaceGrotesk_600SemiBold';
const SERIF = 'PlayfairDisplay_400Regular';
const SERIF_ITALIC = 'PlayfairDisplay_400Regular_Italic';

const absoluteSvgStyle = StyleSheet.absoluteFillObject;

/** PRNG déterministe (mulberry32) — remplace `Math.random()` du ZIP pour un cover VVIP stable. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Positions figées de la poussière d'étoiles VVIP — calculées une fois, jamais recalculées au rendu. */
const VVIP_DUST: { x: number; y: number; r: number; o: number }[] = (() => {
  const rand = mulberry32(1226);
  return Array.from({ length: 60 }, () => ({
    x: rand() * 400,
    y: rand() * 300,
    r: rand() * 1.2,
    o: rand() * 0.8,
  }));
})();

const InviteCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="invite-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#f5e9d4" />
        <Stop offset="0.55" stopColor="#e8d0a3" />
        <Stop offset="1" stopColor="#c9a874" />
      </LinearGradient>
      <Pattern id="inv-p" width={40} height={40} patternUnits="userSpaceOnUse">
        <Path d="M0 20h40M20 0v40" stroke="#8a6a3a" strokeWidth={0.4} opacity={0.3} />
      </Pattern>
    </Defs>
    <Rect width="400" height="300" fill="url(#invite-bg)" />
    <Rect width="400" height="300" fill="url(#inv-p)" />
    <SvgText x="200" y="180" textAnchor="middle" fontFamily={SERIF} fontSize="120" fill="#8a6a3a" opacity={0.15} fontWeight="800">
      I
    </SvgText>
  </Svg>
);

const FamilleCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="famille-bg" x1="0" y1="0" x2="0.3" y2="1">
        <Stop offset="0" stopColor="#7d3a4a" />
        <Stop offset="1" stopColor="#4a1d2a" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#famille-bg)" />
    {Array.from({ length: 8 }).map((_, i) => (
      <Circle
        key={i}
        cx={50 + i * 45}
        cy={150 + Math.sin(i) * 40}
        r={20 + i * 3}
        fill="none"
        stroke="#e8b8c0"
        strokeWidth={0.6}
        opacity={0.25}
      />
    ))}
    <Path d="M0 250 Q 200 200 400 250" stroke="#f0c8d0" strokeWidth={1} fill="none" opacity={0.4} />
  </Svg>
);

const VipCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="vip-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#1a1208" />
        <Stop offset="0.5" stopColor="#3d2a10" />
        <Stop offset="1" stopColor="#0a0604" />
      </LinearGradient>
      <LinearGradient id="vip-gold-g" x1="0" x2="1">
        <Stop offset="0" stopColor="#d4af37" />
        <Stop offset="0.5" stopColor="#f5e08c" />
        <Stop offset="1" stopColor="#8a6a1a" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#vip-bg)" />
    <SvgText x="200" y="200" textAnchor="middle" fontFamily={SERIF} fontSize="180" fill="url(#vip-gold-g)" fontWeight="800" opacity={0.9}>
      V
    </SvgText>
    <SvgText x="240" y="200" textAnchor="middle" fontFamily={SERIF} fontSize="180" fill="url(#vip-gold-g)" fontWeight="800" opacity={0.9}>
      I
    </SvgText>
    <SvgText x="280" y="200" textAnchor="middle" fontFamily={SERIF} fontSize="180" fill="url(#vip-gold-g)" fontWeight="800" opacity={0.9}>
      P
    </SvgText>
  </Svg>
);

const VvipCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <RadialGradient id="vvip-bg" cx="50%" cy="0%" r="85%">
        <Stop offset="0" stopColor="#2a1a3a" />
        <Stop offset="0.7" stopColor="#08040e" />
      </RadialGradient>
      <LinearGradient id="vvip-plat-g" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#f8f6ff" />
        <Stop offset="0.5" stopColor="#c0b8d8" />
        <Stop offset="1" stopColor="#8878a8" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#vvip-bg)" />
    {VVIP_DUST.map((d, i) => (
      <Circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff" opacity={d.o} />
    ))}
    <Polygon points="200,60 260,180 200,240 140,180" fill="none" stroke="url(#vvip-plat-g)" strokeWidth={1.5} />
    <Polygon points="200,90 240,175 200,215 160,175" fill="none" stroke="url(#vvip-plat-g)" strokeWidth={0.8} opacity={0.6} />
    <SvgText
      x="200"
      y="185"
      textAnchor="middle"
      fontFamily={DISPLAY_BOLD}
      fontSize="24"
      fill="url(#vvip-plat-g)"
      fontWeight="700"
      letterSpacing="4"
    >
      VVIP
    </SvgText>
  </Svg>
);

const ParticipantCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="participant-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#0f4a5c" />
        <Stop offset="1" stopColor="#1a7a94" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#participant-bg)" />
    {Array.from({ length: 12 }).map((_, i) => (
      <Rect key={i} x={i * 35} y={280 - i * 8} width={30} height={i * 8} fill="#5ec4d8" opacity={0.15 + i * 0.03} />
    ))}
    <Circle cx="320" cy="80" r="40" fill="none" stroke="#a0e0ee" strokeWidth={1.2} opacity={0.5} />
    <Circle cx="320" cy="80" r="20" fill="#a0e0ee" opacity={0.2} />
  </Svg>
);

const PresseCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Rect width="400" height="300" fill="#0a0a0a" />
    {Array.from({ length: 30 }).map((_, i) => (
      <Line key={i} x1="0" y1={i * 10} x2="400" y2={i * 10} stroke="#fff" strokeWidth={0.3} opacity={0.15} />
    ))}
    <SvgText x="200" y="140" textAnchor="middle" fontFamily={SERIF} fontSize="72" fill="#fff" fontWeight="800" letterSpacing="-2">
      PRESS
    </SvgText>
    <Rect x="80" y="170" width="240" height="2" fill="#fff" />
    <SvgText x="200" y="200" textAnchor="middle" fontFamily={MONO_FONT} fontSize="10" fill="#fff" letterSpacing="6" opacity={0.7}>
      MEDIA · CREDENTIAL
    </SvgText>
  </Svg>
);

const PhotographeCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="photo-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#2a2a2a" />
        <Stop offset="1" stopColor="#0a0a0a" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#photo-bg)" />
    <Circle cx="200" cy="150" r="80" fill="none" stroke="#f0f0f0" strokeWidth={2} opacity={0.4} />
    <Circle cx="200" cy="150" r="60" fill="none" stroke="#f0f0f0" strokeWidth={1} opacity={0.3} />
    <Circle cx="200" cy="150" r="40" fill="none" stroke="#f0f0f0" strokeWidth={0.8} opacity={0.25} />
    <Circle cx="200" cy="150" r="20" fill="#f0f0f0" opacity={0.15} />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <Line
        key={a}
        x1="200"
        y1="150"
        x2={200 + Math.cos((a * Math.PI) / 180) * 90}
        y2={150 + Math.sin((a * Math.PI) / 180) * 90}
        stroke="#f0f0f0"
        strokeWidth={0.4}
        opacity={0.3}
      />
    ))}
  </Svg>
);

const VideasteCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="videaste-bg" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#1a0a2a" />
        <Stop offset="1" stopColor="#050208" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#videaste-bg)" />
    {Array.from({ length: 20 }).map((_, i) => (
      <Rect key={`t${i}`} x={i * 20 + 5} y="10" width={10} height={15} fill="#8858c8" opacity={0.4} />
    ))}
    {Array.from({ length: 20 }).map((_, i) => (
      <Rect key={`b${i}`} x={i * 20 + 5} y="275" width={10} height={15} fill="#8858c8" opacity={0.4} />
    ))}
    <Rect x="60" y="70" width="280" height="160" fill="none" stroke="#c8a8ff" strokeWidth={1} opacity={0.4} />
    <Polygon points="180,130 180,170 220,150" fill="#c8a8ff" opacity={0.7} />
  </Svg>
);

const StaffCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="staff-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#003d5c" />
        <Stop offset="1" stopColor="#001a2a" />
      </LinearGradient>
      <Pattern id="staff-g" width={20} height={20} patternUnits="userSpaceOnUse">
        <Path d="M0 0L20 20M20 0L0 20" stroke="#4a90b8" strokeWidth={0.3} opacity={0.4} />
      </Pattern>
    </Defs>
    <Rect width="400" height="300" fill="url(#staff-bg)" />
    <Rect width="400" height="300" fill="url(#staff-g)" />
    <Rect x="60" y="120" width="280" height="60" fill="#001525" stroke="#4a90b8" />
    <SvgText x="200" y="160" textAnchor="middle" fontFamily={DISPLAY_BOLD} fontSize="28" fill="#a0d0e8" fontWeight="700" letterSpacing="8">
      STAFF
    </SvgText>
  </Svg>
);

const OrganisationCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="org-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#1a1a2e" />
        <Stop offset="1" stopColor="#0a0a18" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#org-bg)" />
    <Circle cx="200" cy="150" r="6" fill="#6a8aff" />
    {[0, 60, 120, 180, 240, 300].map((a) => {
      const x = 200 + Math.cos((a * Math.PI) / 180) * 70;
      const y = 150 + Math.sin((a * Math.PI) / 180) * 70;
      return (
        <G key={a}>
          <Line x1="200" y1="150" x2={x} y2={y} stroke="#6a8aff" strokeWidth={0.6} opacity={0.5} />
          <Circle cx={x} cy={y} r="4" fill="#a0b8ff" />
        </G>
      );
    })}
    {[30, 90, 150, 210, 270, 330].map((a) => {
      const x = 200 + Math.cos((a * Math.PI) / 180) * 115;
      const y = 150 + Math.sin((a * Math.PI) / 180) * 115;
      return (
        <G key={a}>
          <Line x1="200" y1="150" x2={x} y2={y} stroke="#6a8aff" strokeWidth={0.3} opacity={0.3} />
          <Circle cx={x} cy={y} r="2.5" fill="#6a8aff" opacity={0.6} />
        </G>
      );
    })}
  </Svg>
);

const ScannerCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Rect width="400" height="300" fill="#050a0a" />
    {Array.from({ length: 40 }).map((_, i) => (
      <Line
        key={i}
        x1={i * 10}
        y1="0"
        x2={i * 10}
        y2="300"
        stroke="#00ff9c"
        strokeWidth={i % 3 === 0 ? 2 : 0.4}
        opacity={i % 3 === 0 ? 0.6 : 0.3}
      />
    ))}
    <Rect x="0" y="145" width="400" height="2" fill="#00ff9c" opacity={0.9} />
    <Rect x="0" y="140" width="400" height="12" fill="#00ff9c" opacity={0.15} />
  </Svg>
);

const SecuriteCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="securite-bg" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#2a0505" />
        <Stop offset="1" stopColor="#0a0000" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#securite-bg)" />
    <Path
      d="M200 40 L280 80 L280 160 Q280 220 200 260 Q120 220 120 160 L120 80 Z"
      fill="none"
      stroke="#ff4a4a"
      strokeWidth={2}
      opacity={0.7}
    />
    <Path d="M200 60 L265 92 L265 160 Q265 210 200 240 Q135 210 135 160 L135 92 Z" fill="#ff4a4a" opacity={0.08} />
    <SvgText x="200" y="170" textAnchor="middle" fontFamily={DISPLAY_BOLD} fontSize="22" fill="#ffa8a8" fontWeight="700" letterSpacing="4">
      SECURITY
    </SvgText>
  </Svg>
);

const BenevoleCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="benevole-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#f5b04a" />
        <Stop offset="1" stopColor="#d97840" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#benevole-bg)" />
    {Array.from({ length: 15 }).map((_, i) => {
      const x = (i * 67) % 400;
      const y = (i * 97) % 300;
      return <Circle key={i} cx={x} cy={y} r={15 + i} fill="none" stroke="#fff" strokeWidth={0.8} opacity={0.25} />;
    })}
    <Path d="M200 100 Q 220 130 200 160 Q 180 130 200 100" fill="#fff" opacity={0.9} />
    <Path d="M170 130 Q 200 150 230 130" stroke="#fff" strokeWidth={2} fill="none" opacity={0.9} />
  </Svg>
);

const TechniqueCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <Pattern id="tech-c" width={30} height={30} patternUnits="userSpaceOnUse">
        <Path d="M15 0v10M15 20v10M0 15h10M20 15h10" stroke="#4ac8d8" strokeWidth={0.5} />
        <Circle cx="15" cy="15" r="2" fill="#4ac8d8" />
      </Pattern>
    </Defs>
    <Rect width="400" height="300" fill="#0a1418" />
    <Rect width="400" height="300" fill="url(#tech-c)" opacity={0.5} />
    <Rect x="140" y="110" width="120" height="80" fill="#0a1418" stroke="#4ac8d8" strokeWidth={1.5} />
    <SvgText x="200" y="158" textAnchor="middle" fontFamily={MONO_FONT} fontSize="18" fill="#7ce0f0" letterSpacing="2">
      TECH.OPS
    </SvgText>
  </Svg>
);

const SponsorCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="sponsor-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#f5f5f5" />
        <Stop offset="1" stopColor="#d8d8d8" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#sponsor-bg)" />
    {Array.from({ length: 6 }).map((_, i) => (
      <Rect key={i} x={20 + i * 62} y="120" width={50} height={60} fill="none" stroke="#1a1a1a" strokeWidth={0.6} opacity={0.4} />
    ))}
    <SvgText x="200" y="80" textAnchor="middle" fontFamily={DISPLAY_SEMIBOLD} fontSize="14" fill="#1a1a1a" letterSpacing="8" fontWeight="600">
      OFFICIAL SPONSOR
    </SvgText>
    <Line x1="140" y1="220" x2="260" y2="220" stroke="#1a1a1a" strokeWidth={2} />
    <SvgText x="200" y="245" textAnchor="middle" fontFamily={SERIF} fontSize="24" fill="#1a1a1a" fontWeight="700">
      INVORA
    </SvgText>
  </Svg>
);

const PartenaireCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="partenaire-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#0a3a3a" />
        <Stop offset="1" stopColor="#0a1a2a" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#partenaire-bg)" />
    <Circle cx="150" cy="150" r="60" fill="none" stroke="#5ee0c0" strokeWidth={1.2} opacity={0.6} />
    <Circle cx="250" cy="150" r="60" fill="none" stroke="#5ee0c0" strokeWidth={1.2} opacity={0.6} />
    <Path d="M180 110 Q 200 150 220 110" stroke="#5ee0c0" strokeWidth={0.5} opacity={0.4} fill="none" />
    <SvgText x="200" y="155" textAnchor="middle" fontFamily={DISPLAY_SEMIBOLD} fontSize="11" fill="#a0f0d8" letterSpacing="4">
      PARTNER
    </SvgText>
  </Svg>
);

const ConferencierCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="conferencier-bg" x1="0" y1="0" x2="0.3" y2="1">
        <Stop offset="0" stopColor="#2a1a4a" />
        <Stop offset="1" stopColor="#0a0518" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#conferencier-bg)" />
    {Array.from({ length: 12 }).map((_, i) => (
      <Ellipse
        key={i}
        cx="200"
        cy="150"
        rx={30 + i * 15}
        ry={10 + i * 4}
        fill="none"
        stroke="#c8a0ff"
        strokeWidth={0.4}
        opacity={0.5 - i * 0.03}
      />
    ))}
    <Circle cx="200" cy="150" r="12" fill="#e8d0ff" />
    <SvgText x="200" y="270" textAnchor="middle" fontFamily={SERIF_ITALIC} fontStyle="italic" fontSize="20" fill="#c8a0ff">
      Keynote
    </SvgText>
  </Svg>
);

const FormateurCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="formateur-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#1a4a3a" />
        <Stop offset="1" stopColor="#0a2418" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#formateur-bg)" />
    <Rect x="60" y="80" width="280" height="140" fill="none" stroke="#7ae0b0" strokeWidth={1} opacity={0.5} />
    {Array.from({ length: 5 }).map((_, i) => (
      <Line
        key={i}
        x1="80"
        y1={110 + i * 22}
        x2={80 + (i % 2 ? 180 : 220)}
        y2={110 + i * 22}
        stroke="#7ae0b0"
        strokeWidth={1}
        opacity={0.5}
      />
    ))}
    <SvgText x="80" y="250" fontFamily={DISPLAY_SEMIBOLD} fontSize="14" fill="#a0f0c8" letterSpacing="3" fontWeight="600">
      MASTERCLASS
    </SvgText>
  </Svg>
);

const JuryCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="jury-bg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#4a1a2a" />
        <Stop offset="1" stopColor="#1a0510" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#jury-bg)" />
    <Path
      d="M200 60 L215 120 L275 120 L228 155 L245 215 L200 178 L155 215 L172 155 L125 120 L185 120 Z"
      fill="none"
      stroke="#f0c860"
      strokeWidth={1.5}
    />
    <Path
      d="M200 90 L210 128 L248 128 L218 150 L228 188 L200 165 L172 188 L182 150 L152 128 L190 128 Z"
      fill="#f0c860"
      opacity={0.15}
    />
    <SvgText x="200" y="270" textAnchor="middle" fontFamily={SERIF} fontSize="18" fill="#f0c860" letterSpacing="6">
      JURY
    </SvgText>
  </Svg>
);

const AutoriteCover = () => (
  <Svg style={absoluteSvgStyle} width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <Defs>
      <LinearGradient id="autorite-bg" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#0a1a3a" />
        <Stop offset="1" stopColor="#050a1a" />
      </LinearGradient>
    </Defs>
    <Rect width="400" height="300" fill="url(#autorite-bg)" />
    <Rect x="80" y="60" width="240" height="180" fill="none" stroke="#d0b060" strokeWidth={2} />
    <Rect x="90" y="70" width="220" height="160" fill="none" stroke="#d0b060" strokeWidth={0.5} />
    <Path
      d="M200 100 L 220 140 L 260 145 L 230 175 L 240 215 L 200 195 L 160 215 L 170 175 L 140 145 L 180 140 Z"
      fill="#d0b060"
      opacity={0.25}
    />
    <SvgText x="200" y="260" textAnchor="middle" fontFamily={SERIF} fontSize="12" fill="#d0b060" letterSpacing="6">
      RÉPUBLIQUE · INVORA
    </SvgText>
  </Svg>
);

const COVER_BY_TYPE: Record<PassType, () => ReactElement> = {
  invite: InviteCover,
  famille: FamilleCover,
  vip: VipCover,
  vvip: VvipCover,
  participant: ParticipantCover,
  presse: PresseCover,
  photographe: PhotographeCover,
  videaste: VideasteCover,
  staff: StaffCover,
  organisation: OrganisationCover,
  scanner: ScannerCover,
  securite: SecuriteCover,
  benevole: BenevoleCover,
  technique: TechniqueCover,
  sponsor: SponsorCover,
  partenaire: PartenaireCover,
  conferencier: ConferencierCover,
  formateur: FormateurCover,
  jury: JuryCover,
  autorite: AutoriteCover,
};

/** Art de cover officiel (démo) pour un `PassType` — remplacé par une photo réelle si fournie. */
export function AccessPassCoverArt({ type }: { type: PassType }) {
  const Cover = COVER_BY_TYPE[type] ?? InviteCover;
  return <Cover />;
}
