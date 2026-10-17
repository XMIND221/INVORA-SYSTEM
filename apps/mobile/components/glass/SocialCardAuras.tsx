import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { SocialCardPaint } from '@/lib/glass/social-palette';

function stopParts(color: string): { stopColor: string; stopOpacity: number } {
  const match = color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (!match) return { stopColor: color, stopOpacity: 1 };
  return {
    stopColor: `rgb(${match[1]},${match[2]},${match[3]})`,
    stopOpacity: match[4] != null ? Number(match[4]) : 1,
  };
}

function asColors(colors: string[]): [string, string, ...string[]] {
  return colors as [string, string, ...string[]];
}

function asLocations(locations: number[]): [number, number, ...number[]] {
  return locations as [number, number, ...number[]];
}

/** Fonds officiels : voile famille, ou auras du thème signature. */
export function SocialCardAuras({
  paint,
  width,
  height,
}: {
  paint: SocialCardPaint;
  width: number;
  height: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <>
      {paint.wash ? (
        <LinearGradient
          colors={asColors(paint.wash.colors)}
          locations={asLocations(paint.wash.locations)}
          start={paint.wash.start}
          end={paint.wash.end}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {paint.linearAuras.map((aura, index) => (
        <LinearGradient
          key={`lin-${index}`}
          colors={asColors(aura.colors)}
          locations={asLocations(aura.locations)}
          start={aura.start}
          end={aura.end}
          style={StyleSheet.absoluteFill}
        />
      ))}
      {paint.radialAuras.length > 0 ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.auraHost]}>
          <View style={{ width: width / 2, height: height / 2, transform: [{ scale: 2 }] }}>
        <Svg width={width / 2} height={height / 2}>
          <Defs>
            {paint.radialAuras.map((aura, index) => (
              <RadialGradient
                key={`rad-${index}`}
                id={`${uid}-a${index}`}
                cx={(aura.cx / 100) * (width / 2)}
                cy={(aura.cy / 100) * (height / 2)}
                rx={(aura.rx / 100) * (width / 2)}
                ry={(aura.ry / 100) * (height / 2)}
                gradientUnits="userSpaceOnUse"
              >
                {aura.stops.map((stop, stopIndex) => {
                  const parts = stopParts(stop.color);
                  return (
                    <Stop
                      key={stopIndex}
                      offset={`${stop.at}%`}
                      stopColor={parts.stopColor}
                      stopOpacity={parts.stopOpacity}
                    />
                  );
                })}
              </RadialGradient>
            ))}
          </Defs>
          {paint.radialAuras.map((_, index) => (
            <Rect key={`rect-${index}`} x={0} y={0} width={width / 2} height={height / 2} fill={`url(#${uid}-a${index})`} />
          ))}
        </Svg>
          </View>
        </View>
      ) : null}
      {paint.tintGlow ? (
        <LinearGradient
          colors={asColors(paint.tintGlow.colors)}
          locations={asLocations(paint.tintGlow.locations)}
          start={paint.tintGlow.start}
          end={paint.tintGlow.end}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  auraHost: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
