import type { InvoraIconName } from '@/lib/invora-icon-registry';

export type AccessTypeTheme = {
  accent: string;
  accentSoft: string;
  gradient: readonly [string, string];
  border: string;
  icon: InvoraIconName;
};

const DEFAULT: AccessTypeTheme = {
  accent: '#9D88E6',
  accentSoft: '#9B86CC',
  gradient: ['rgba(157,136,230,0.24)', 'rgba(157,136,230,0.05)'],
  border: 'rgba(157,136,230,0.35)',
  icon: 'sparkles',
};

const THEMES: Record<string, AccessTypeTheme> = {
  standard: {
    accent: '#6B8DEF',
    accentSoft: '#93A8F2',
    gradient: ['rgba(107,141,239,0.26)', 'rgba(107,141,239,0.05)'],
    border: 'rgba(107,141,239,0.38)',
    icon: 'people',
  },
  famille: {
    accent: '#D4869C',
    accentSoft: '#E8A8B8',
    gradient: ['rgba(212,134,156,0.28)', 'rgba(212,134,156,0.05)'],
    border: 'rgba(212,134,156,0.38)',
    icon: 'heart',
  },
  vip: {
    accent: '#9D88E6',
    accentSoft: '#A793D5',
    gradient: ['rgba(157,136,230,0.32)', 'rgba(157,136,230,0.06)'],
    border: 'rgba(157,136,230,0.42)',
    icon: 'star',
  },
  vvip: {
    accent: '#9B7BD4',
    accentSoft: '#B89AE8',
    gradient: ['rgba(155,123,212,0.28)', 'rgba(155,123,212,0.05)'],
    border: 'rgba(155,123,212,0.4)',
    icon: 'diamond',
  },
  press: {
    accent: '#3D9A8B',
    accentSoft: '#5BB8A8',
    gradient: ['rgba(61,154,139,0.28)', 'rgba(61,154,139,0.05)'],
    border: 'rgba(61,154,139,0.38)',
    icon: 'newspaper',
  },
  staff: {
    accent: '#5C6B82',
    accentSoft: '#7A8A9E',
    gradient: ['rgba(92,107,130,0.28)', 'rgba(92,107,130,0.05)'],
    border: 'rgba(92,107,130,0.38)',
    icon: 'briefcase',
  },
  backstage: {
    accent: '#C07A52',
    accentSoft: '#D99872',
    gradient: ['rgba(192,122,82,0.28)', 'rgba(192,122,82,0.05)'],
    border: 'rgba(192,122,82,0.38)',
    icon: 'musical-notes',
  },
  loge: {
    accent: '#6B5891',
    accentSoft: '#8069B5',
    gradient: ['rgba(78,50,145,0.28)', 'rgba(78,50,145,0.05)'],
    border: 'rgba(78,50,145,0.4)',
    icon: 'diamond',
  },
  artist: {
    accent: '#9E4A5F',
    accentSoft: '#C06A7E',
    gradient: ['rgba(158,74,95,0.28)', 'rgba(158,74,95,0.05)'],
    border: 'rgba(158,74,95,0.38)',
    icon: 'musical-notes',
  },
};

const CUSTOM_PALETTE: AccessTypeTheme[] = [
  {
    accent: '#7B8FD4',
    accentSoft: '#A3B2E8',
    gradient: ['rgba(123,143,212,0.28)', 'rgba(123,143,212,0.05)'],
    border: 'rgba(123,143,212,0.38)',
    icon: 'sparkles',
  },
  {
    accent: '#4A7BA7',
    accentSoft: '#6B9BC4',
    gradient: ['rgba(74,123,167,0.28)', 'rgba(74,123,167,0.05)'],
    border: 'rgba(74,123,167,0.38)',
    icon: 'pricetags',
  },
  {
    accent: '#3D9A8B',
    accentSoft: '#5BB8A8',
    gradient: ['rgba(61,154,139,0.28)', 'rgba(61,154,139,0.05)'],
    border: 'rgba(61,154,139,0.38)',
    icon: 'ribbon',
  },
  {
    accent: '#C07A52',
    accentSoft: '#D99872',
    gradient: ['rgba(192,122,82,0.28)', 'rgba(192,122,82,0.05)'],
    border: 'rgba(192,122,82,0.38)',
    icon: 'ticket',
  },
];

export function accessTypeTheme(code: string, index = 0): AccessTypeTheme {
  if (THEMES[code]) return THEMES[code];
  if (code.startsWith('custom_')) {
    return CUSTOM_PALETTE[index % CUSTOM_PALETTE.length] ?? DEFAULT;
  }
  return DEFAULT;
}

export function isCustomAccessCode(code: string): boolean {
  return code.startsWith('custom_');
}

export function createCustomAccessCode(): string {
  return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
