import { Platform } from 'react-native';
import raw from './access-types.json';

export type AccessGroup = 'guest' | 'team';
export type AccessStatus = 'active' | 'used' | 'expired' | 'revoked';

export type AccessType = {
  key: string;
  appId: string;
  order: number;
  num: string;
  name: string;
  label: string;
  group: AccessGroup;
  color: string;
  metal: null | { id: string; label: string; hi: string; mid: string; lo: string };
  description: string;
  zones: string[];
  perks: string[];
  level: number;
  tier: string;
  zone: string;
  icon: string;
  lucide: string;
  image: string;
  tokens: {
    edge: string;
    ink: string;
    dot: string;
    rimTile: string;
    rimHi: string;
    rimLo: string;
    glow: string;
    glowSoft: string;
    tint: string;
    passBg: string[];
    passBgLocations: number[];
    barOn: string;
    barGlow: string;
    foil: string[] | null;
  };
};

export const ACCESS_TYPES = raw.types as AccessType[];
export const ACCESS_BY_KEY: Record<string, AccessType> = Object.fromEntries(ACCESS_TYPES.map((t) => [t.key, t]));
export const ACCESS_BY_APP_ID: Record<string, AccessType> = Object.fromEntries(ACCESS_TYPES.map((t) => [t.appId, t]));
export const ACCESS_GROUPS = raw.groups as { id: AccessGroup; title: string; subtitle: string; keys: string[] }[];
export const ACCESS_STATUS = raw.status as Record<AccessStatus, { label: string; color: string }>;

export const INK = {
  night: '#0B0E13',
  deep: '#07090D',
  text: '#F3F4F7',
  sub: '#C9CDD6',
  muted: '#8C93A1',
  line: 'rgba(255,255,255,0.10)',
  qrPaper: '#F6F4EF',
};

// Map these to the font names already loaded in the app (expo-font / @expo-google-fonts).
export const FONT = {
  regular: 'Geist_400Regular',
  medium: 'Geist_500Medium',
  semibold: 'Geist_600SemiBold',
  bold: 'Geist_700Bold',
  heavy: 'Geist_800ExtraBold',
  mono: 'GeistMono_500Medium',
  monoSemi: 'GeistMono_600SemiBold',
};

export const ND = Platform.OS !== 'web'; // useNativeDriver

export const MOTION = {
  tileEnter: { duration: 520, translateY: 28, stagger: 55 },
  tilePress: { scale: 0.98 },
  sheetIn: { backdrop: 260, translateY: 28, scaleFrom: 0.97 },
  sheetOut: { duration: 220 },
  qrRingPeriod: 30000,
  sheen: { travel: 4900, rest: 4100 },
};
