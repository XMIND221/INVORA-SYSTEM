// @ts-nocheck
/* INVORA · Plan de salle — icônes (24 px, trait 1.6, sièges en points pleins). */
import type { ReactNode, SVGProps } from 'react';
import type { LayoutId } from '../seating';

type P = SVGProps<SVGSVGElement>;
const Svg = ({ children, sw = 1.6, ...p }: P & { sw?: number; children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none" {...p}>
    {children}
  </svg>
);
const Dots = ({ pts }: { pts: [number, number][] }) => (
  <g fill="currentColor" stroke="none">{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.5} />)}</g>
);

export const LAYOUT_ICONS: Record<LayoutId, ReactNode> = {
  round: <Svg><circle cx="12" cy="12" r="4.4" /><Dots pts={[[12, 3.6], [17.9, 6.1], [20.4, 12], [17.9, 17.9], [12, 20.4], [6.1, 17.9], [3.6, 12], [6.1, 6.1]]} /></Svg>,
  rect: <Svg><rect x="5" y="9" width="14" height="6" rx="1.2" /><Dots pts={[[8, 5.6], [12, 5.6], [16, 5.6], [8, 18.4], [12, 18.4], [16, 18.4], [1.9, 12], [22.1, 12]]} /></Svg>,
  square: <Svg><rect x="7.5" y="7.5" width="9" height="9" rx="1.2" /><Dots pts={[[12, 3.8], [20.2, 12], [12, 20.2], [3.8, 12]]} /></Svg>,
  u: <Svg><path d="M6 4.5V17.5H18V4.5H15.5V15H8.5V4.5Z" /><Dots pts={[[2.8, 7.5], [2.8, 12.5], [9.5, 21], [14.5, 21], [21.2, 7.5], [21.2, 12.5]]} /></Svg>,
  rows: <Svg><path d="M6 4H18" /><Dots pts={[4.5, 9.5, 14.5, 19.5].flatMap((x) => [10, 15, 20].map((y): [number, number] => [x, y]))} /></Svg>,
  none: (
    <Svg sw={1.5}>
      {[3.5, 10, 16.5].flatMap((y) => [3.5, 10, 16.5].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" rx="1.2" />))}
    </Svg>
  ),
  cabaret: <Svg><path d="M6 3.5H18" /><circle cx="12" cy="13.5" r="4.2" /><Dots pts={[[18.9, 11.5], [18.9, 17.5], [14.6, 21], [9.4, 21], [5.1, 17.5], [5.1, 11.5]]} /></Svg>,
  imperial: <Svg><rect x="3.5" y="9.5" width="17" height="5" rx="1" /><Dots pts={[[6, 6], [10, 6], [14, 6], [18, 6], [6, 18], [10, 18], [14, 18], [18, 18]]} /></Svg>,
  classe: (
    <Svg><path d="M6 3.5H18" /><rect x="3.5" y="7.5" width="7" height="2.2" rx="0.6" /><rect x="13.5" y="7.5" width="7" height="2.2" rx="0.6" />
      <rect x="3.5" y="15" width="7" height="2.2" rx="0.6" /><rect x="13.5" y="15" width="7" height="2.2" rx="0.6" />
      <Dots pts={[[5.5, 12], [8.5, 12], [15.5, 12], [18.5, 12], [5.5, 19.5], [8.5, 19.5], [15.5, 19.5], [18.5, 19.5]]} /></Svg>
  ),
  cocktail: <Svg><circle cx="7.5" cy="8" r="2.2" /><circle cx="16.5" cy="16" r="2.2" /><Dots pts={[[7.5, 3.6], [11.9, 8], [7.5, 12.4], [3.1, 8], [16.5, 11.6], [20.9, 16], [16.5, 20.4], [12.1, 16]]} /></Svg>,
  amphi: <Svg><path d="M7 3.5H17" /><path d="M4.5 9.5Q12 14.5 19.5 9.5" /><Dots pts={[[4, 13.5], [8, 16.5], [12, 17.3], [16, 16.5], [20, 13.5], [6.5, 20.5], [12, 21.6], [17.5, 20.5]]} /></Svg>,
  italian: (
    <Svg><path d="M8 3.5H16" /><path d="M6 8.5Q12 15 18 8.5" /><rect x="1.8" y="6" width="3" height="3.4" rx="0.6" /><rect x="19.2" y="6" width="3" height="3.4" rx="0.6" />
      <path d="M3 17Q12 24.5 21 17" /><Dots pts={[[8.5, 13.2], [12, 14.2], [15.5, 13.2]]} /></Svg>
  )
};

const Ui = ({ d, sw = 20, size = 15 }: { d: string; sw?: number; size?: number }) => (
  <svg viewBox="0 0 256 256" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none">
    <path d={d} />
  </svg>
);
export const IconMinus = () => <Ui d="M48 128H208" />;
export const IconPlus = () => <Ui d="M48 128H208M128 48V208" />;
export const IconReset = () => <Ui sw={18} size={16} d="M24 56V104H72M67.59 192A88 88 0 1 0 65.77 65.77L24 104" />;
export const IconCheck = () => <Ui sw={22} size={14} d="M40 144L96 200L224 72" />;
export const IconCross = () => <Ui sw={22} size={14} d="M64 64L192 192M192 64L64 192" />;
export const IconChevron = () => <Ui sw={22} size={12} d="M64 96L128 160L192 96" />;
export const IconSliders = () => <Ui sw={18} size={16} d="M40 80H120M168 80H216M40 176H72M120 176H216M144 56V104M96 152V200" />;
export const IconFit =() => <Ui sw={18} size={16} d="M40 96V40H96M160 40H216V96M216 160V216H160M96 216H40V160" />;
