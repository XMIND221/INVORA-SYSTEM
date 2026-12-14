import { useId } from 'react';
import { accessFondSrc, accessTypeMark, type AccessTypeV3 } from '@/lib/access-catalog/resolve';

/** Même carte que l’app (étape 6 de l’organisateur) : components/create/AccessPassCard.tsx. */
export const PASS_ASPECT = 1.58;

const DEFAULT_FOIL = ['#524375', '#B4A2DC', '#6B569C', '#C6B8E5', '#524375'];
const MONO = "'JetBrains Mono', ui-monospace, monospace";
const CARD_SERIF = "'Cormorant Garamond', 'Playfair Display', Georgia, serif";

function palette(type: AccessTypeV3 | null) {
  if (!type) {
    return { edge: '#3E8E86', ink: '#F3E7C8', foil: DEFAULT_FOIL, rim: 'rgba(255,255,255,0.14)', tone: '#3E8E86', glint: '#A492CE' };
  }
  const t = type.tokens as AccessTypeV3['tokens'] & { foil?: string[] | null };
  return {
    edge: t.edge,
    ink: t.ink,
    foil: t.foil?.length ? t.foil : DEFAULT_FOIL,
    rim: t.rimTile,
    tone: type.color,
    glint: type.key === 'vvip' ? '#DCDCE6' : '#A492CE',
  };
}

function formatDay(date?: string | null): string {
  if (!date) return '';
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '').toUpperCase();
}

export function AccessPassCardWeb({
  type,
  name,
  count,
  unit,
  eventTitle,
  eventDate,
  eventTime,
  eventPlace,
}: {
  type: AccessTypeV3 | null;
  name: string;
  count: number;
  unit: string;
  eventTitle?: string;
  /** Jour au format AAAA-MM-JJ. */
  eventDate?: string | null;
  eventTime?: string | null;
  eventPlace?: string | null;
}) {
  const p = palette(type);
  const uid = useId().replace(/:/g, '');
  const mark = type ? accessTypeMark(type.key, type.name) : name.toUpperCase();
  const label = type?.label ?? 'ACCÈS SUR MESURE';
  const serial = `N° 001 — ${String(Math.max(1, count)).padStart(3, '0')}`;
  const meta = [formatDay(eventDate), eventTime?.slice(0, 5), eventPlace].filter(Boolean).join('  ·  ');
  const stub = '24%';

  return (
    <article
      className="relative w-full overflow-hidden"
      style={{
        aspectRatio: String(PASS_ASPECT),
        borderRadius: 24,
        background: `linear-gradient(135deg, ${p.edge}, #0B0C10)`,
        boxShadow: '0 18px 30px rgba(0,0,0,0.45)',
        containerType: 'inline-size',
      }}
    >
      <style>{`
        @keyframes invoraPassSheen { 0%, 62% { transform: translateX(-60cqw) skewX(-18deg); } 100% { transform: translateX(120cqw) skewX(-18deg); } }
        @keyframes invoraPassPulse { 0% { opacity: 0; transform: scale(1); } 15% { opacity: 0.9; } 72%, 100% { opacity: 0; transform: scale(1.35); } }
      `}</style>
      {type ? (
        <img
          src={accessFondSrc(type)}
          alt=""
          className="pointer-events-none absolute top-0 h-full object-cover"
          style={{ right: stub, width: '62%', opacity: 0.55 }}
        />
      ) : null}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(90deg, rgba(9,10,14,0.92) 25%, rgba(9,10,14,0.55) 55%, rgba(9,10,14,0.15) 100%)' }}
      />

      {/* Guilloché, rosette, bande de dorure, perforation du talon */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 158 100" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`${uid}-foil`} x1="0" y1="0" x2="1" y2="0">
            {p.foil.map((c, i) => (
              <stop key={i} offset={i / (p.foil.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        </defs>
        {Array.from({ length: 14 }).map((_, i) => {
          const y = 18 + i * 5;
          return (
            <path
              key={i}
              d={`M0 ${y} C 31.6 ${y - 9}, 55.3 ${y + 9}, 86.9 ${y} S 134.3 ${y - 8}, 158 ${y}`}
              stroke={p.ink}
              strokeOpacity={0.07}
              strokeWidth={0.5}
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        <rect x={0} y={64} width={158 * 0.76} height={1.4} fill={`url(#${uid}-foil)`} />
        <rect x={0} y={67.2} width={158 * 0.76} height={0.5} fill={`url(#${uid}-foil)`} opacity={0.6} />
      </svg>
      <div
        className="pointer-events-none absolute top-0 bottom-0"
        style={{
          right: stub,
          width: 3,
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.28) 1.6px, transparent 1.8px)',
          backgroundSize: '3px 9px',
          transform: 'translateX(1.5px)',
        }}
      />

      {/* Reflet qui passe */}
      <div
        className="pointer-events-none absolute -top-5 -bottom-5"
        style={{
          width: '30cqw',
          background: 'linear-gradient(90deg, rgba(255,248,230,0), rgba(255,248,230,0.13), rgba(255,248,230,0))',
          animation: 'invoraPassSheen 7.4s cubic-bezier(0.4,0,0.2,1) 1.4s infinite',
        }}
      />

      {/* En-tête */}
      <div className="absolute left-[18px] top-[13px] flex items-center gap-2" style={{ right: `calc(${stub} + 14px)` }}>
        <img src="/brand/invora-symbole-blanc.png" alt="" className="h-[14px] w-[14px] object-contain opacity-90" />
        <span className="truncate" style={{ fontFamily: MONO, fontWeight: 600, fontSize: 12.5, letterSpacing: '0.16em', color: p.ink }}>
          {mark}
        </span>
        <img src="/brand/invora-typo-nuit.png" alt="INVORA" className="ml-auto block w-auto" style={{ height: 10 }} />
      </div>

      {/* Corps */}
      <div className="absolute left-[18px] top-[34%] flex flex-col gap-0.5" style={{ right: `calc(${stub} + 14px)` }}>
        {eventTitle ? (
          <p className="truncate italic" style={{ fontFamily: CARD_SERIF, fontWeight: 500, fontSize: 20, lineHeight: '23px', color: '#F6F3EC' }}>
            {eventTitle}
          </p>
        ) : null}
        <p className="truncate" style={{ fontFamily: MONO, fontWeight: 500, fontSize: 9.5, letterSpacing: '0.12em', color: 'rgba(246,243,236,0.62)' }}>
          {meta}
        </p>
      </div>

      <div className="absolute bottom-[14px] left-[18px] flex flex-col gap-[3px]" style={{ right: `calc(${stub} + 14px)` }}>
        <p className="truncate font-semibold text-white" style={{ fontSize: 24, lineHeight: '27px', letterSpacing: '-0.4px' }}>
          {name}
        </p>
        <p className="truncate" style={{ fontFamily: MONO, fontWeight: 600, fontSize: 9, letterSpacing: '0.14em', color: p.ink }}>
          {label}  ·  {serial}
        </p>
      </div>

      {/* Talon */}
      <div
        className="absolute bottom-0 right-0 top-0 flex flex-col items-center px-1.5 pb-2.5 pt-[7px]"
        style={{ width: stub, background: 'rgba(255,255,255,0.045)' }}
      >
        <p className="font-semibold" style={{ fontSize: 26, lineHeight: '29px', letterSpacing: '-0.6px', color: p.ink }}>
          {count}
        </p>
        <p style={{ fontFamily: MONO, fontWeight: 500, fontSize: 8.5, letterSpacing: '0.16em', color: 'rgba(246,243,236,0.6)' }}>
          {unit.toUpperCase()}
        </p>
        <div className="flex-1" />
        <div className="relative">
          <span
            className="pointer-events-none absolute -inset-0.5 rounded-[11px]"
            style={{ border: `1.5px solid ${p.glint}`, animation: 'invoraPassPulse 1.8s ease-out infinite' }}
          />
          <span
            className="flex items-center justify-center rounded-[9px] p-1.5"
            style={{ border: `1.2px solid ${p.glint}AA`, background: `linear-gradient(180deg, ${p.glint}33, rgba(255,255,255,0.04))` }}
          >
            <img src="/brand/invora-symbole-blanc.png" alt="" className="h-[26px] w-[30px] object-contain" />
          </span>
        </div>
        <p className="mt-[5px] flex items-center gap-[3px]" style={{ fontFamily: MONO, fontWeight: 600, fontSize: 8, letterSpacing: '0.16em', color: p.glint }}>
          OUVRIR
          <svg width="8" height="8" viewBox="0 0 10 10" aria-hidden>
            <path d="M3 1l4 4-4 4" stroke={p.glint} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </svg>
        </p>
      </div>

      <div className="pointer-events-none absolute left-0 right-0 top-0" style={{ height: 3, background: p.tone, opacity: 0.9 }} />
      <div className="pointer-events-none absolute inset-0" style={{ borderRadius: 24, border: `1px solid ${p.rim}` }} />
      <div className="pointer-events-none absolute top-0" style={{ left: 24, right: 24, height: 1, background: 'rgba(255,255,255,0.22)' }} />
    </article>
  );
}
