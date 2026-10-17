import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { FONT } from './accessTheme';

// ⚠️ PLACEHOLDER — replace both components with the project's OFFICIAL INVORA symbol / wordmark
// (existing asset or component). Do not redraw the brand mark.
export function InvoraMark({ size = 16, color = '#FFFFFF', opacity = 1 }: { size?: number; color?: string; opacity?: number }) {
  return (
    <Svg width={size} height={size} viewBox="10 10 80 80" opacity={opacity}>
      <Path d="M35 12.92A40 40 0 0 0 35 87.08L35 78.27A32 32 0 0 1 35 21.73ZM65 12.92A40 40 0 0 1 65 87.08L65 78.27A32 32 0 0 0 65 21.73Z" fill={color} />
      <Rect x={46} y={12.92} width={8} height={74.16} rx={4} fill={color} />
    </Svg>
  );
}

export function InvoraWordmark({ height = 12, color = '#FFFFFF' }: { height?: number; color?: string }) {
  return (
    <View style={{ height, justifyContent: 'center' }}>
      <Text style={{ fontFamily: FONT.bold, fontSize: height, lineHeight: height * 1.1, letterSpacing: height * 0.28, color }}>INVORA</Text>
    </View>
  );
}
