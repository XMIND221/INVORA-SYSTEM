import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import type { EventMotif } from '@/lib/event-motif';

export function EventMotifMark({ motif, color }: { motif: EventMotif; color: string }) {
  return (
    <Svg width={36} height={22} viewBox="0 0 36 22">
      {motif === 'rings' ? (
        <>
          <Circle cx={14} cy={11} r={6} stroke={color} strokeWidth={1.3} fill="none" />
          <Circle cx={22} cy={11} r={6} stroke={color} strokeWidth={1.3} fill="none" />
        </>
      ) : null}
      {motif === 'diamond' ? <Path d="M18 2l7 8-7 10L11 10Z" stroke={color} strokeWidth={1.3} fill="none" /> : null}
      {motif === 'feet' ? (
        <>
          <Ellipse cx={13} cy={13} rx={3.2} ry={4.2} stroke={color} strokeWidth={1.2} fill="none" />
          <Ellipse cx={23} cy={13} rx={3.2} ry={4.2} stroke={color} strokeWidth={1.2} fill="none" />
          <Circle cx={11} cy={6} r={1.1} fill={color} />
          <Circle cx={21} cy={6} r={1.1} fill={color} />
        </>
      ) : null}
      {motif === 'dove' ? <Path d="M6 14c4-1 7-5 9-9 2 4 5 8 10 9-4 1-7-1-10-3-2 2-5 4-9 3Z" fill={color} /> : null}
      {motif === 'cap' ? (
        <>
          <Path d="M4 10l14-6 14 6-14 6Z" stroke={color} strokeWidth={1.2} fill="none" />
          <Path d="M12 13v4c4 2 10 2 14 0v-4" stroke={color} strokeWidth={1.2} fill="none" />
        </>
      ) : null}
      {motif === 'cake' ? (
        <>
          <Rect x={8} y={10} width={20} height={8} rx={2} stroke={color} strokeWidth={1.2} fill="none" />
          <Path d="M14 10V7M18 10V6M22 10V7" stroke={color} strokeWidth={1.2} strokeLinecap="round" />
        </>
      ) : null}
      {motif === 'conference' ? (
        <>
          <Circle cx={12} cy={8} r={2.2} stroke={color} strokeWidth={1.2} fill="none" />
          <Circle cx={24} cy={8} r={2.2} stroke={color} strokeWidth={1.2} fill="none" />
          <Path d="M7 17c1-3 3-4 5-4s4 1 5 4M19 17c1-3 3-4 5-4s4 1 5 4" stroke={color} strokeWidth={1.2} fill="none" />
        </>
      ) : null}
      {motif === 'crown' ? <Path d="M6 16l3-8 4 5 5-8 5 8 4-5 3 8Z" stroke={color} strokeWidth={1.2} fill="none" /> : null}
      {motif === 'glass' ? <Path d="M8 3h20L20 12v5M14 17h8" stroke={color} strokeWidth={1.2} fill="none" strokeLinejoin="round" /> : null}
      {motif === 'music' ? (
        <>
          <Path d="M14 16V5l12-2v11" stroke={color} strokeWidth={1.2} fill="none" />
          <Circle cx={12} cy={16} r={2.4} stroke={color} strokeWidth={1.2} fill="none" />
          <Circle cx={24} cy={14} r={2.4} stroke={color} strokeWidth={1.2} fill="none" />
        </>
      ) : null}
      {motif === 'ticket' ? <Path d="M6 6h24v4a3 3 0 0 0 0 4v4H6v-4a3 3 0 0 0 0-4Z" stroke={color} strokeWidth={1.2} fill="none" /> : null}
      {motif === 'star' ? <Path d="M18 2l3.2 6.6L28 10l-5 4.6L24.4 21 18 17.6 11.6 21 13 14.6 8 10l6.8-1.4Z" fill={color} /> : null}
      {motif === 'crescent' ? <Path d="M22 4a8 8 0 1 0 0 14 6 6 0 1 1 0-14Z" fill={color} /> : null}
      {motif === 'dome' ? (
        <>
          <Path d="M6 16V11a12 12 0 0 1 24 0v5" stroke={color} strokeWidth={1.2} fill="none" />
          <Path d="M18 4v3" stroke={color} strokeWidth={1.2} />
        </>
      ) : null}
      {motif === 'handshake' ? <Path d="M4 12l6-4 4 3 4-3 6 4-6 4H10Z" stroke={color} strokeWidth={1.2} fill="none" /> : null}
      {motif === 'bow' ? <Path d="M18 11c-4-5-10-4-12 0 2 4 8 5 12 0Zm0 0c4-5 10-4 12 0-2 4-8 5-12 0Zm0 0v6" stroke={color} strokeWidth={1.2} fill="none" /> : null}
      {motif === 'trophy' ? (
        <>
          <Path d="M12 3h12v6a6 6 0 0 1-12 0Z" stroke={color} strokeWidth={1.2} fill="none" />
          <Path d="M12 6H8a4 4 0 0 0 4 4M24 6h4a4 4 0 0 1-4 4M18 15v3M14 20h8" stroke={color} strokeWidth={1.2} fill="none" />
        </>
      ) : null}
      {motif === 'columns' ? (
        <>
          <Path d="M6 18V8M18 18V8M30 18V8M4 8h28M5 18h26" stroke={color} strokeWidth={1.2} />
        </>
      ) : null}
      {motif === 'laurel' ? (
        <>
          <Path d="M16 18C10 14 8 8 10 3c4 2 6 6 6 15Z" fill={color} />
          <Path d="M20 18c6-4 8-10 6-15-4 2-6 6-6 15Z" fill={color} />
        </>
      ) : null}
    </Svg>
  );
}
