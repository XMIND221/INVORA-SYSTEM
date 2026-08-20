import Svg, { Path } from 'react-native-svg';
import type { CutShape } from '@/lib/essence-cards/types';

type Props = {
  shape: CutShape;
  accent: string;
  width: number;
  height: number;
};

/** Signature de coupe architecturale — au-dessus du dégradé bas. */
export function EssenceCardCut({ shape, accent, width, height }: Props) {
  const fillAccent = `${accent}18`;
  const stroke = accent;
  const sw = 0.6;

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: '28%', width: '100%', height: '18%' }}
    >
      {shape === 'arch' && (
        <>
          <Path d="M0 30 L0 16 C 25 -4, 75 -4, 100 16 L100 30 Z" fill={fillAccent} />
          <Path d="M0 16 C 25 -4, 75 -4, 100 16" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
        </>
      )}
      {shape === 'soft-curve' && (
        <>
          <Path d="M0 30 L0 22 Q 50 6, 100 22 L100 30 Z" fill={fillAccent} />
          <Path d="M0 22 Q 50 6, 100 22" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
        </>
      )}
      {shape === 'angle' && (
        <>
          <Path d="M0 30 L0 22 L60 12 L100 22 L100 30 Z" fill={fillAccent} />
          <Path d="M0 22 L60 12 L100 22" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
        </>
      )}
      {shape === 'diagonal' && (
        <>
          <Path d="M0 30 L0 26 L100 10 L100 30 Z" fill={fillAccent} />
          <Path d="M0 26 L100 10" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
        </>
      )}
      {shape === 'motion' && (
        <>
          <Path d="M0 30 L0 24 L100 14 L100 30 Z" fill={fillAccent} />
          <Path d="M0 24 L100 14" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
          <Path d="M0 28 L100 18" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.25} />
        </>
      )}
      {shape === 'heritage' && (
        <>
          <Path d="M0 30 L0 20 Q 25 10, 50 18 T 100 20 L100 30 Z" fill={fillAccent} />
          <Path d="M0 20 Q 25 10, 50 18 T 100 20" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
        </>
      )}
      {shape === 'prestige' && (
        <>
          <Path d="M0 30 L0 20 L100 20 L100 30 Z" fill={fillAccent} />
          <Path d="M0 20 L100 20" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
          <Path d="M0 17 L100 17" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.3} />
        </>
      )}
      {shape === 'wave' && (
        <>
          <Path d="M0 30 L0 22 Q 20 10, 40 20 T 80 20 T 120 22 L100 30 Z" fill={fillAccent} />
          <Path d="M0 22 Q 20 10, 40 20 T 80 20 T 120 22" fill="none" stroke={stroke} strokeWidth={sw} opacity={0.55} />
        </>
      )}
    </Svg>
  );
}
