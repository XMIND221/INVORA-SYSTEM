import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { SvgProps } from 'react-native-svg';

export function DoorPrepareGlyph({ color = '#D4AF37', width = 24, height = 24, ...rest }: SvgProps & { color?: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...rest}>
      <Rect x="4" y="3" width="16" height="18" rx="3" stroke={color} strokeWidth="1.6" />
      <Path d="M8 8h8M8 12h5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <Circle cx="15" cy="15" r="1.5" fill={color} />
    </Svg>
  );
}

export function DoorCommunicateGlyph({ color = '#D4AF37', width = 24, height = 24, ...rest }: SvgProps & { color?: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...rest}>
      <Path
        d="M4 10c0-3.3 2.7-6 6-6h4c3.3 0 6 2.7 6 6v2c0 1.1-.9 2-2 2h-1.5l-2.5 3v-3H10c-3.3 0-6-2.7-6-6v-2z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <Path d="M9 10h6M9 13h4" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity={0.7} />
    </Svg>
  );
}

export function DoorEventDayGlyph({ color = '#D4AF37', width = 24, height = 24, ...rest }: SvgProps & { color?: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...rest}>
      <Path d="M12 3v4M8 7h8" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <Path
        d="M6 11c2 4 4 6 6 8 2-2 4-4 6-8"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="11" r="2" fill={`${color}44`} stroke={color} strokeWidth="1.2" />
    </Svg>
  );
}

export function ShareWhatsappGlyph({ color = '#25D366', width = 24, height = 24, ...rest }: SvgProps & { color?: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...rest}>
      <Path
        d="M12 3a8.5 8.5 0 00-7.3 12.8L3 21l5.4-1.6A8.5 8.5 0 1012 3z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <Path d="M9 10.5c.4 1.2 1.3 2.1 2.5 2.5l1-1.2" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </Svg>
  );
}

export function KeyboardHideGlyph({ color = '#D4AF37', width = 24, height = 24, ...rest }: SvgProps & { color?: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...rest}>
      <Rect x="3" y="2.5" width="18" height="13" rx="2.2" stroke={color} strokeWidth="1.6" />
      <Path
        d="M6.5 6h1.6M10.2 6h1.6M14 6h3.5M6.5 9h2.4M11.2 9h2.4M16 9h1.5M8 12h8"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <Path d="M8 19l4 3 4-3" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ScanRingGlyph({ color = '#D4AF37', width = 24, height = 24, ...rest }: SvgProps & { color?: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none" {...rest}>
      <Path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <Circle cx="12" cy="12" r="3.5" stroke={color} strokeWidth="1.6" />
    </Svg>
  );
}
