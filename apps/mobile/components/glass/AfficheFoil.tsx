import Svg, { Circle, Defs, LinearGradient as SvgGradient, Polygon, Stop, Text as SvgText } from 'react-native-svg';

/** Métal de la famille : or, bronze, chrome glacé, cuivre, argent… */
export type Foil = { stops: string[]; ink: string };

const FOIL_BY_FAMILY: Record<string, { dark: Foil; light: Foil }> = {
  famille: {
    dark: { stops: ['#FFF3C4', '#9983CB', '#644D99', '#C2B4E3', '#7C67AD'], ink: '#130D22' },
    light: { stops: ['#6B4A16', '#634E94', '#4A320C', '#5B4888', '#5C3F10'], ink: '#FFF6E0' },
  },
  religion: {
    dark: { stops: ['#FFF6D2', '#A795CF', '#65538F', '#C6B9E4', '#7C67AD'], ink: '#1F3A2E' },
    light: { stops: ['#1F4A3B', '#3F7A60', '#163628', '#2E6A52', '#1F4A3B'], ink: '#F4EEDD' },
  },
  business: {
    dark: { stops: ['#FFFFFF', '#CFE3F7', '#7FA6D1', '#F2F8FF', '#A7D1F2'], ink: '#14263F' },
    light: { stops: ['#1E3A5C', '#3A6EA8', '#142A45', '#2E5F94', '#1E3A5C'], ink: '#F2F8FF' },
  },
  education: {
    dark: { stops: ['#FFE2C8', '#F2B58A', '#C46A3A', '#FFD3B0', '#E08A55'], ink: '#3A1A08' },
    light: { stops: ['#7A2E0E', '#C2582A', '#5A2008', '#A8461A', '#7A2E0E'], ink: '#FFF2E8' },
  },
  prestige: {
    dark: { stops: ['#FFF6CF', '#9983CB', '#534081', '#C4B5E7', '#7C67AD'], ink: '#100B1C' },
    light: { stops: ['#5A4612', '#534081', '#1D1432', '#483672', '#5A4612'], ink: '#FFF6E0' },
  },
  associations: {
    dark: { stops: ['#EAF5E3', '#B5D2AA', '#6E9A62', '#DDEED4', '#94BD88'], ink: '#1E3A28' },
    light: { stops: ['#1E3A28', '#3F7A55', '#142A1C', '#2F5A3C', '#1E3A28'], ink: '#F2F8EE' },
  },
  culture: {
    dark: { stops: ['#FFE6C8', '#F2BA7E', '#B8642F', '#FFD8AE', '#E09A5C'], ink: '#3A1808' },
    light: { stops: ['#6E3216', '#A8532A', '#4E220C', '#8A4420', '#6E3216'], ink: '#FFF0E4' },
  },
  institution: {
    dark: { stops: ['#FFFFFF', '#D9DEE8', '#8E98AE', '#F4F6FA', '#B8C0D0'], ink: '#1E2E52' },
    light: { stops: ['#1E2E52', '#3A4F82', '#141F3A', '#2E4270', '#1E2E52'], ink: '#F4F6FA' },
  },
};

export function foilFor(familyId: string, light: boolean): Foil {
  const f = FOIL_BY_FAMILY[familyId] ?? FOIL_BY_FAMILY.prestige!;
  return light ? f.light : f.dark;
}

function FoilDefs({ id, foil, vertical = false }: { id: string; foil: Foil; vertical?: boolean }) {
  return (
    <Defs>
      <SvgGradient id={id} x1="0" y1="0" x2={vertical ? '0.35' : '1'} y2="1">
        {foil.stops.map((c, i) => (
          <Stop key={i} offset={String(i / (foil.stops.length - 1))} stopColor={c} />
        ))}
      </SvgGradient>
    </Defs>
  );
}

/** Découpe le titre en lignes selon une largeur de caractère estimée. */
function wrap(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Titre en feuille métallique (dégradé dans les lettres). */
export function FoilTitle({
  id,
  text,
  width,
  fontSize,
  lineHeight,
  fontFamily,
  letterSpacing = 0,
  charWidth,
  center,
  foil,
}: {
  id: string;
  text: string;
  width: number;
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  letterSpacing?: number;
  charWidth: number;
  center: boolean;
  foil: Foil;
}) {
  const maxChars = Math.max(6, Math.floor(width / (fontSize * charWidth + letterSpacing)));
  const lines = wrap(text, maxChars);
  const h = lines.length * lineHeight + fontSize * 0.25;
  return (
    <Svg width={width} height={h}>
      <FoilDefs id={id} foil={foil} vertical />
      {lines.map((line, i) => (
        <SvgText
          key={i}
          x={center ? width / 2 : 0}
          y={fontSize * 0.9 + i * lineHeight}
          textAnchor={center ? 'middle' : 'start'}
          fontFamily={fontFamily}
          fontSize={fontSize}
          letterSpacing={letterSpacing}
          fill={`url(#${id})`}
        >
          {line}
        </SvgText>
      ))}
    </Svg>
  );
}

/** Sceau de date : rosace dentelée métallique. */
export function FoilSeal({
  id,
  size,
  big,
  small,
  foil,
  fontBig,
  fontSmall,
}: {
  id: string;
  size: number;
  big: string;
  small: string;
  foil: Foil;
  fontBig: string;
  fontSmall: string;
}) {
  const c = size / 2;
  const teeth = 44;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? c : c * 0.92;
    const a = (i * Math.PI) / teeth;
    pts.push(`${c + r * Math.cos(a)},${c + r * Math.sin(a)}`);
  }
  const bigSize = (big.length > 3 ? 0.24 : big.length > 2 ? 0.3 : 0.4) * size;
  return (
    <Svg width={size} height={size}>
      <FoilDefs id={id} foil={foil} />
      <Polygon points={pts.join(' ')} fill={`url(#${id})`} />
      <Circle cx={c} cy={c} r={c * 0.8} fill="none" stroke={foil.ink} strokeWidth={size * 0.008} opacity={0.55} />
      <Circle cx={c} cy={c} r={c * 0.74} fill="none" stroke={foil.ink} strokeWidth={size * 0.004} strokeDasharray={`${size * 0.01} ${size * 0.02}`} opacity={0.5} />
      <SvgText x={c} y={c + bigSize * 0.3} textAnchor="middle" fontFamily={fontBig} fontSize={bigSize} fill={foil.ink}>
        {big}
      </SvgText>
      <SvgText x={c} y={c + bigSize * 0.3 + size * 0.13} textAnchor="middle" fontFamily={fontSmall} fontSize={size * 0.075} letterSpacing={size * 0.015} fill={foil.ink}>
        {small}
      </SvgText>
    </Svg>
  );
}
