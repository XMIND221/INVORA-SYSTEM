import { useId, useMemo } from 'react';

/** Même sceau de cire que l’app : apps/mobile/components/create/WaxSeal.tsx. */
function waxPath(cx: number, cy: number, r: number): string {
  const n = 72;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const wobble = Math.sin(t * 7) * 0.028 + Math.sin(t * 13 + 1.3) * 0.018 + Math.sin(t * 3 + 0.4) * 0.022;
    const rr = r * (1 + wobble);
    pts.push(`${(cx + Math.cos(t) * rr).toFixed(2)},${(cy + Math.sin(t) * rr).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
}

export function WaxSealWeb({
  size,
  tone = '#7C67AD',
  caption = '✦ INVORA ✦ ACCÈS PRIVÉ ✦ SCELLÉ ',
}: {
  /** Diamètre en CSS (ex. « 44cqw »). */
  size: string;
  tone?: string;
  caption?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const S = 100;
  const c = S / 2;
  const R = S * 0.4;
  const ring = S * 0.31;
  const textR = S * 0.335;
  const wax = useMemo(() => waxPath(c, c, R), [c, R]);
  const shadow = useMemo(() => waxPath(c + 1.5, c + 3, R), [c, R]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: `calc(${size} * 1.5)`, height: `calc(${size} * 1.5)` }}>
      <style>{`
        @keyframes ${uid}spin { to { transform: rotate(360deg); } }
        @keyframes ${uid}breath { 0% { opacity: 0; transform: scale(1); } 15% { opacity: 0.75; } 76%, 100% { opacity: 0; transform: scale(1.45); } }
        @keyframes ${uid}glint { 0%, 61% { transform: translateX(-100%) rotate(22deg); } 100% { transform: translateX(340%) rotate(22deg); } }
        @media (prefers-reduced-motion: reduce) { .${uid}m { animation: none !important; } }
      `}</style>
      <span
        className={`${uid}m pointer-events-none absolute rounded-full`}
        style={{
          width: `calc(${size} * 0.8)`,
          height: `calc(${size} * 0.8)`,
          border: '1.5px solid #B3A2DB',
          animation: `${uid}breath 2.1s ease-out infinite`,
        }}
      />
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${S} ${S}`} aria-hidden>
          <defs>
            <radialGradient id={`${uid}-wax`} cx="38%" cy="32%" r="75%">
              <stop offset="0" stopColor="#FFF1C2" />
              <stop offset="0.22" stopColor={tone} />
              <stop offset="0.7" stopColor="#7A5A1E" />
              <stop offset="1" stopColor="#3A2A0C" />
            </radialGradient>
            <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFF4CF" stopOpacity={0.95} />
              <stop offset="0.5" stopColor="#67519A" stopOpacity={0.5} />
              <stop offset="1" stopColor="#140E22" stopOpacity={0.9} />
            </linearGradient>
            <radialGradient id={`${uid}-well`} cx="50%" cy="55%" r="55%">
              <stop offset="0" stopColor="#5C4314" stopOpacity={0.55} />
              <stop offset="1" stopColor="#1E1505" stopOpacity={0.15} />
            </radialGradient>
          </defs>
          <path d={shadow} fill="#000" opacity={0.35} />
          <path d={wax} fill={`url(#${uid}-wax)`} />
          <path d={wax} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth={1.4} />
          <circle cx={c} cy={c} r={ring} fill={`url(#${uid}-well)`} />
          <circle cx={c} cy={c} r={ring} fill="none" stroke="#CABCEB" strokeOpacity={0.55} strokeWidth={1} />
          <circle cx={c} cy={c} r={ring - 3} fill="none" stroke="#140E22" strokeOpacity={0.5} strokeWidth={0.8} />
        </svg>
        <svg
          className={`${uid}m absolute inset-0 h-full w-full`}
          viewBox={`0 0 ${S} ${S}`}
          style={{ animation: `${uid}spin 24s linear infinite` }}
          aria-hidden
        >
          <defs>
            <path
              id={`${uid}-arc`}
              d={`M ${c - textR},${c} a ${textR},${textR} 0 1,1 ${textR * 2},0 a ${textR},${textR} 0 1,1 ${-textR * 2},0`}
            />
          </defs>
          <text fill="#2B1E07" fillOpacity={0.75} fontSize={S * 0.072} fontWeight={700} letterSpacing={S * 0.022}>
            <textPath href={`#${uid}-arc`}>{caption}</textPath>
          </text>
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <img
            src="/brand/invora-symbole-blanc.png"
            alt=""
            className="absolute object-contain"
            style={{ width: '36%', height: '36%', transform: 'translate(0.8%, 1.2%)', opacity: 0.55, filter: 'brightness(0)' }}
          />
          <img
            src="/brand/invora-symbole-blanc.png"
            alt="INVORA"
            className="relative object-contain"
            style={{ width: '36%', height: '36%', filter: 'sepia(0.35) brightness(1.02)' }}
          />
        </div>
        <div className="pointer-events-none absolute overflow-hidden rounded-full" style={{ inset: '10%' }}>
          <span
            className={`${uid}m absolute`}
            style={{
              top: '-50%',
              width: '25%',
              height: '200%',
              background: 'rgba(255,248,220,0.42)',
              animation: `${uid}glint 2.3s cubic-bezier(0.65,0,0.35,1) infinite`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
