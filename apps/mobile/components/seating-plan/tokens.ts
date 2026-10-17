import type { SeatState, ZoneId } from '@/modules/seating-plan';

/** Jetons Nocturne du pack plan de salle (hex, sans CSS variables). */
export const SEAT_THEME = {
  bg: '#0B0E13',
  surface: '#11151C',
  text: '#e9e9ed',
  divider: 'rgba(233,233,237,0.11)',
  room: '#0E1117',
  wall: 'rgba(233,233,237,0.13)',
  grid: 'rgba(233,233,237,0.09)',
  stage: '#141820',
  table: '#1A1E27',
  tableLine: '#4b4f5c',
  free: '#161A22',
  off: '#13161C',
  copper: '#C48A4A',
  copper100: '#F3E6D4',
  copper300: '#D4A574',
  copper800: '#6B4A2E',
  ink100: '#f3f5fe',
  ink200: '#e4e7f5',
  ink300: '#cfd3e5',
  ink400: '#b2b6ca',
  ink500: '#9397ab',
  ink600: '#75798c',
  ink700: '#595d6c',
  ink800: '#3f424d',
} as const;

const ZONE: Record<ZoneId, { line: string; fill: string }> = {
  std: { line: '#C48A4A', fill: '#5A3E28' },
  vip: { line: '#E8C35A', fill: '#5C4E24' },
  presse: { line: '#7BA3D4', fill: '#2A3A52' },
  pmr: { line: '#6DC4A0', fill: '#2A4A40' },
  loge: { line: '#D48AA8', fill: '#4A2A3A' },
};

export function zoneColor(id: ZoneId) {
  return ZONE[id] ?? ZONE.std;
}

export function seatPalette(
  state: SeatState,
  zone: ZoneId,
  paint?: { color: string; fill: string },
  dim?: boolean,
) {
  if (state === 'off') {
    return { fill: SEAT_THEME.off, line: SEAT_THEME.ink700, mark: SEAT_THEME.ink700, text: SEAT_THEME.ink500 };
  }
  if (dim) {
    return { fill: SEAT_THEME.free, line: SEAT_THEME.ink800, mark: SEAT_THEME.ink800, text: SEAT_THEME.ink700 };
  }
  if (state === 'free') {
    return { fill: SEAT_THEME.free, line: SEAT_THEME.ink600, mark: SEAT_THEME.ink700, text: SEAT_THEME.ink500 };
  }
  if (paint) {
    return { fill: paint.fill, line: paint.color, mark: paint.color, text: paint.color };
  }
  const z = ZONE[zone] ?? ZONE.std;
  return { fill: z.fill, line: z.line, mark: z.line, text: z.line };
}
