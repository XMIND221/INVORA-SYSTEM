import type { InvoraIconName } from '@/lib/invora-icon-registry';

export type CreateFamilyTheme = {
  accent: string;
  accentSoft: string;
  gradient: readonly [string, string];
  icon: InvoraIconName;
};

const DEFAULT_THEME: CreateFamilyTheme = {
  accent: '#9D88E6',
  accentSoft: '#9B86CC',
  gradient: ['rgba(157,136,230,0.22)', 'rgba(157,136,230,0.04)'],
  icon: 'sparkles',
};

/** Identité couleur premium par famille — étape création catégorie. */
const FAMILY_THEMES: Record<string, CreateFamilyTheme> = {
  famille_ceremonies: {
    accent: '#D4869C',
    accentSoft: '#E8A8B8',
    gradient: ['rgba(212,134,156,0.28)', 'rgba(212,134,156,0.05)'],
    icon: 'heart',
  },
  ceremonies_famille: {
    accent: '#D4869C',
    accentSoft: '#E8A8B8',
    gradient: ['rgba(212,134,156,0.28)', 'rgba(212,134,156,0.05)'],
    icon: 'heart',
  },
  religion_spiritualite: {
    accent: '#7D68AD',
    accentSoft: '#BDB2D8',
    gradient: ['rgba(125,104,173,0.32)', 'rgba(125,104,173,0.06)'],
    icon: 'star',
  },
  business_pro: {
    accent: '#aa96d9',
    accentSoft: '#b8a4e5',
    gradient: ['rgba(170,150,217,0.32)', 'rgba(170,150,217,0.06)'],
    icon: 'briefcase',
  },
  education_jeunesse: {
    accent: '#3D9A8B',
    accentSoft: '#5BB8A8',
    gradient: ['rgba(61,154,139,0.28)', 'rgba(61,154,139,0.05)'],
    icon: 'document',
  },
  prestige_prive: {
    accent: '#9D88E6',
    accentSoft: '#A793D5',
    gradient: ['rgba(157,136,230,0.32)', 'rgba(157,136,230,0.06)'],
    icon: 'diamond',
  },
  associations_communautes: {
    accent: '#C07A52',
    accentSoft: '#D99872',
    gradient: ['rgba(192,122,82,0.28)', 'rgba(192,122,82,0.05)'],
    icon: 'people',
  },
  culture_tradition: {
    accent: '#9E4A5F',
    accentSoft: '#C06A7E',
    gradient: ['rgba(158,74,95,0.28)', 'rgba(158,74,95,0.05)'],
    icon: 'ribbon',
  },
  institutionnel_officiel: {
    accent: '#9D88E6',
    accentSoft: '#917AC8',
    gradient: ['rgba(157,136,230,0.32)', 'rgba(157,136,230,0.06)'],
    icon: 'shield',
  },
  billetterie_publique: {
    accent: '#5B8DEF',
    accentSoft: '#7EA8F5',
    gradient: ['rgba(91,141,239,0.28)', 'rgba(91,141,239,0.05)'],
    icon: 'ticket',
  },
};

export function createFamilyTheme(familyId: string): CreateFamilyTheme {
  return FAMILY_THEMES[familyId] ?? DEFAULT_THEME;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Teinte légèrement différente par sous-catégorie — dérivée de la couleur famille. */
export function variantCardColors(
  theme: CreateFamilyTheme,
  index: number,
): { gradient: [string, string]; border: string; dot: string } {
  const shift = (index % 6) * 0.04;
  const a1 = Math.min(0.34, 0.16 + shift);
  const a2 = Math.max(0.03, 0.08 - shift * 0.4);
  const blend =
    index % 3 === 1 ? theme.accentSoft : index % 3 === 2 ? theme.accent : theme.accent;
  return {
    gradient: [rgba(blend, a1), rgba(theme.accentSoft, a2)],
    border: rgba(theme.accent, activeBorderAlpha(index)),
    dot: index % 3 === 0 ? theme.accent : index % 3 === 1 ? theme.accentSoft : theme.accent,
  };
}

function activeBorderAlpha(index: number): number {
  return 0.28 + (index % 4) * 0.06;
}

export function variantActiveColors(theme: CreateFamilyTheme): {
  gradient: [string, string];
  border: string;
} {
  return {
    gradient: [rgba(theme.accent, 0.22), rgba(theme.accentSoft, 0.1)],
    border: theme.accent,
  };
}
